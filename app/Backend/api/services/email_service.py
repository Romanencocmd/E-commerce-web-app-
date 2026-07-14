import asyncio
import smtplib
from email.message import EmailMessage

from app.Backend.api.core.config import settings


def is_smtp_configured() -> bool:
    return bool(settings.SMTP_HOST and settings.SMTP_FROM_EMAIL)


def build_verification_message(recipient: str, code: str) -> EmailMessage:
    message = EmailMessage()
    message["From"] = settings.SMTP_FROM_EMAIL or "no-reply@vendora.local"
    message["To"] = recipient
    message["Subject"] = "Verify your Vendora account"
    message.set_content(
        "\n".join(
            [
                "Welcome to Vendora.",
                "",
                f"Your verification code is {code}.",
                "This code expires in 15 minutes.",
                "",
                "If you did not create an account, you can ignore this email.",
            ]
        )
    )
    return message


def build_password_reset_message(recipient: str, code: str) -> EmailMessage:
    message = EmailMessage()
    message["From"] = settings.SMTP_FROM_EMAIL or "no-reply@vendora.local"
    message["To"] = recipient
    message["Subject"] = "Reset your Vendora password"
    message.set_content(
        "\n".join(
            [
                "We received a password reset request for your Vendora account.",
                "",
                f"Your reset code is {code}.",
                "This code expires in 15 minutes.",
                "",
                "If you did not request this, you can ignore this email.",
            ]
        )
    )
    return message


def send_message(message: EmailMessage) -> None:
    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as smtp:
        if settings.SMTP_USE_TLS:
            smtp.starttls()

        if settings.SMTP_USERNAME and settings.SMTP_PASSWORD:
            smtp.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)

        smtp.send_message(message)


async def send_verification_email(recipient: str, code: str) -> bool:
    if not is_smtp_configured():
        return False

    message = build_verification_message(recipient, code)
    await asyncio.to_thread(send_message, message)
    return True


async def send_password_reset_email(recipient: str, code: str) -> bool:
    if not is_smtp_configured():
        return False

    message = build_password_reset_message(recipient, code)
    await asyncio.to_thread(send_message, message)
    return True
