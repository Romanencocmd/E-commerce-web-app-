import base64
import binascii
from datetime import date, datetime
from io import BytesIO

from PIL import Image, UnidentifiedImageError
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


AVATAR_DATA_URL_PREFIXES = ("data:image/jpeg;base64,", "data:image/png;base64,", "data:image/webp;base64,")
AVATAR_FORMATS = {"image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WEBP"}
MAX_AVATAR_BYTES = 750 * 1024
MAX_AVATAR_PIXELS = 16_000_000


def validate_password_strength(value: str) -> str:
    has_lowercase = any(character.islower() for character in value)
    has_uppercase = any(character.isupper() for character in value)
    has_number = any(character.isdigit() for character in value)
    has_special = any(not character.isalnum() for character in value)

    if not all((has_lowercase, has_uppercase, has_number, has_special)):
        raise ValueError("Password must include lowercase, uppercase, number, and special character")

    return value


def parse_birth_date(value: date | str | None) -> date | None:
    if value is None or isinstance(value, date):
        return value

    cleaned_value = value.strip()

    for date_format in ("%d/%m/%Y", "%Y-%m-%d"):
        try:
            parsed_date = datetime.strptime(cleaned_value, date_format).date()
        except ValueError:
            continue

        if parsed_date > date.today():
            raise ValueError("Birth date cannot be in the future")

        return parsed_date

    raise ValueError("Birth date must use dd/mm/yyyy")


def validate_avatar_url(value: str | None) -> str | None:
    if value is None:
        return value

    cleaned_value = value.strip()

    if not cleaned_value:
        return None

    if not cleaned_value.startswith(AVATAR_DATA_URL_PREFIXES):
        raise ValueError("Avatar must be a JPEG, PNG, or WebP image")

    header, encoded_image = cleaned_value.split(",", maxsplit=1)
    media_type = header.removeprefix("data:").removesuffix(";base64")

    try:
        image_bytes = base64.b64decode(encoded_image, validate=True)
    except (binascii.Error, ValueError) as error:
        raise ValueError("Avatar contains invalid image data") from error

    if len(image_bytes) > MAX_AVATAR_BYTES:
        raise ValueError("Avatar image is too large")

    try:
        with Image.open(BytesIO(image_bytes)) as image:
            if image.format != AVATAR_FORMATS[media_type]:
                raise ValueError("Avatar content does not match its declared image type")

            width, height = image.size

            if width < 1 or height < 1 or width * height > MAX_AVATAR_PIXELS:
                raise ValueError("Avatar dimensions are not allowed")

            image.verify()
    except (Image.DecompressionBombError, UnidentifiedImageError, OSError) as error:
        raise ValueError("Avatar is not a valid image") from error

    return cleaned_value


class UserBase(BaseModel):
    email: EmailStr

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()


class UserSchema(UserBase):
    id: int
    name: str
    birth_date: date | None = None
    avatar_url: str | None = None
    is_email_verified: bool
    model_config = ConfigDict(from_attributes=True)


class UserCreate(UserBase):
    name: str = Field(min_length=2, max_length=80)
    birth_date: date
    password: str = Field(min_length=9, max_length=128)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        cleaned_value = " ".join(value.strip().split())

        if len(cleaned_value) < 2:
            raise ValueError("Name must be at least 2 characters")

        return cleaned_value

    @field_validator("birth_date", mode="before")
    @classmethod
    def clean_birth_date(cls, value: date | str) -> date:
        parsed_date = parse_birth_date(value)

        if parsed_date is None:
            raise ValueError("Birth date is required")

        return parsed_date

    @field_validator("password")
    @classmethod
    def clean_password(cls, value: str) -> str:
        return validate_password_strength(value)


class UserOut(UserSchema):
    pass


class UserUpdate(BaseModel):
    name: str | None = Field(default=None, max_length=80)
    email: EmailStr | None = None
    password: str | None = Field(default=None, min_length=9, max_length=128)


class UserProfileUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=80)
    birth_date: date | None = None
    avatar_url: str | None = None

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str | None) -> str | None:
        if value is None:
            return value

        cleaned_value = " ".join(value.strip().split())

        if len(cleaned_value) < 2:
            raise ValueError("Name must be at least 2 characters")

        return cleaned_value

    @field_validator("birth_date", mode="before")
    @classmethod
    def clean_birth_date(cls, value: date | str | None) -> date | None:
        return parse_birth_date(value)

    @field_validator("avatar_url")
    @classmethod
    def clean_avatar_url(cls, value: str | None) -> str | None:
        return validate_avatar_url(value)


class UserLogin(UserBase):
    password: str = Field(min_length=1, max_length=128)


class AuthResponse(BaseModel):
    message: str
    user: UserOut
    requires_verification: bool = False
    dev_verification_code: str | None = None
    verification_expires_minutes: int | None = None
    access_token: str | None = None
    token_type: str | None = None
    expires_in: int | None = None


class EmailVerificationRequest(UserBase):
    code: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")


class ResendVerificationRequest(UserBase):
    pass


class PasswordResetRequest(UserBase):
    pass


class PasswordResetConfirm(UserBase):
    code: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")
    password: str = Field(min_length=9, max_length=128)

    @field_validator("password")
    @classmethod
    def clean_password(cls, value: str) -> str:
        return validate_password_strength(value)


class PasswordResetChallengeResponse(BaseModel):
    message: str
    email: EmailStr
    dev_reset_code: str | None = None
    reset_expires_minutes: int


class VerificationChallengeResponse(BaseModel):
    message: str
    email: EmailStr
    requires_verification: bool = True
    dev_verification_code: str | None = None
    verification_expires_minutes: int

