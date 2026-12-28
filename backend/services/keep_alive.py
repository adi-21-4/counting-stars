import logging
import os
import threading

import requests

logger = logging.getLogger("keep_alive")

# The host puts the service to sleep after 15 minutes without a request.
DEFAULT_INTERVAL = 300

_started = threading.Event()
_stop = threading.Event()


def get_url():
    """
    Returns the public address to call, or None when there is none,
    which is the case on a local machine.
    """

    url = (os.getenv("KEEP_ALIVE_URL") or "").strip()

    if url:
        return url

    # Render sets this to the public address of the service.
    base = (os.getenv("RENDER_EXTERNAL_URL") or "").strip().rstrip("/")

    if base:
        return f"{base}/api/health"

    return None


def get_interval():
    try:
        return int(os.getenv("KEEP_ALIVE_INTERVAL", DEFAULT_INTERVAL))

    except ValueError:
        return DEFAULT_INTERVAL


def ping(url):
    try:
        response = requests.get(
            url,
            headers={"User-Agent": "counting-stars-keep-alive"},
            timeout=30
        )

        if response.status_code >= 400:
            logger.warning(
                "Keep-alive call to %s returned %s",
                url,
                response.status_code
            )
            return False

        return True

    except requests.RequestException as error:
        logger.warning("Keep-alive call to %s failed: %s", url, error)
        return False


def _run(url, interval):
    # wait() returns True only when stop() is called.
    while not _stop.wait(interval):
        ping(url)


def start():
    """
    Calls the service's own public address every few minutes so the host
    always sees traffic and never puts it to sleep. Returns True when the
    calls were started.
    """

    url = get_url()
    interval = get_interval()

    if not url or interval <= 0:
        return False

    if _started.is_set():
        return True

    _started.set()

    threading.Thread(
        target=_run,
        args=(url, interval),
        name="keep-alive",
        daemon=True
    ).start()

    print(
        f"Keep-alive calls to {url} every {interval} seconds",
        flush=True
    )

    return True


def stop():
    _stop.set()
