import unittest

from pydantic import ValidationError
from pwdlib.hashers.bcrypt import BcryptHasher

from app.Backend.api.core.config import settings
from app.Backend.api.core.security import (
    TokenValidationError,
    create_access_token,
    decode_token,
    hash_password,
    verify_password_and_update,
)
from app.Backend.api.schemas.user import UserProfileUpdate


class PasswordSecurityTests(unittest.TestCase):
    def test_new_passwords_use_argon2(self):
        password = "Strong-Test9!"
        password_hash = hash_password(password)

        self.assertTrue(password_hash.startswith("$argon2"))
        self.assertEqual(verify_password_and_update(password, password_hash), (True, None))

    def test_legacy_bcrypt_hash_is_upgraded_after_verification(self):
        password = "Strong-Test9!"
        legacy_hash = BcryptHasher().hash(password)

        is_valid, upgraded_hash = verify_password_and_update(password, legacy_hash)

        self.assertTrue(is_valid)
        self.assertIsNotNone(upgraded_hash)
        self.assertTrue(upgraded_hash.startswith("$argon2"))


class JwtSecurityTests(unittest.TestCase):
    def test_access_token_contains_bound_subject_and_session(self):
        encoded_token, expires_in = create_access_token(user_id=12, session_id=34)
        claims = decode_token(encoded_token, "access")

        self.assertEqual(claims["sub"], "12")
        self.assertEqual(claims["sid"], "34")
        self.assertEqual(expires_in, settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60)

    def test_tampered_token_is_rejected(self):
        encoded_token, _ = create_access_token(user_id=12, session_id=34)
        replacement = "A" if encoded_token[-1] != "A" else "B"

        with self.assertRaises(TokenValidationError):
            decode_token(f"{encoded_token[:-1]}{replacement}", "access")

    def test_access_token_cannot_be_used_as_refresh_token(self):
        encoded_token, _ = create_access_token(user_id=12, session_id=34)

        with self.assertRaises(TokenValidationError):
            decode_token(encoded_token, "refresh")


class UploadValidationTests(unittest.TestCase):
    def test_invalid_avatar_payload_is_rejected(self):
        with self.assertRaises(ValidationError):
            UserProfileUpdate(avatar_url="data:image/png;base64,bm90LWFuLWltYWdl")


if __name__ == "__main__":
    unittest.main()
