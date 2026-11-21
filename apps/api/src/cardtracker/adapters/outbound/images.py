import io
from pathlib import Path

import boto3
from botocore.exceptions import ClientError
from PIL import Image


class PillowThumbnailer:
    def thumbnail(self, data: bytes, width: int) -> bytes:
        with Image.open(io.BytesIO(data)) as img:
            ratio = width / img.width
            resized = img.convert("RGBA").resize(
                (width, round(img.height * ratio)), Image.Resampling.LANCZOS
            )
            out = io.BytesIO()
            resized.save(out, format="WEBP", quality=82, method=6)
            return out.getvalue()


class LocalImageStore:
    def __init__(self, root: Path) -> None:
        self._root = root

    def exists(self, key: str) -> bool:
        return (self._root / key).exists()

    def put(self, key: str, data: bytes, content_type: str) -> None:
        path = self._root / key
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)


class R2ImageStore:
    def __init__(self, endpoint_url: str, bucket: str, access_key_id: str, secret: str) -> None:
        self._bucket = bucket
        self._s3 = boto3.client(
            "s3",
            endpoint_url=endpoint_url,
            aws_access_key_id=access_key_id,
            aws_secret_access_key=secret,
            region_name="auto",
        )

    def exists(self, key: str) -> bool:
        try:
            self._s3.head_object(Bucket=self._bucket, Key=key)
        except ClientError:
            return False
        return True

    def put(self, key: str, data: bytes, content_type: str) -> None:
        self._s3.put_object(
            Bucket=self._bucket,
            Key=key,
            Body=data,
            ContentType=content_type,
            CacheControl="public, max-age=31536000, immutable",
        )
