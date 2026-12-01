"""Accept dash characters in otherwise standard public LinkedIn post URLs."""

from yt_dlp.extractor.linkedin import LinkedInIE


class CnerdLinkedInPostIE(LinkedInIE):
    IE_NAME = 'cnerd:linkedin'
    _VALID_URL = (
        r'https://www\.linkedin\.com/posts/[^/?#]+-(?P<id>[0-9]{1,24})-[\w-]{4}'
        r'/?(?:[?#]|$)'
    )
