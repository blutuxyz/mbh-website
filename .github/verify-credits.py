"""Run from the trusted base checkout. Never execute files from the PR."""
import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile


def require(condition, reason):
    if not condition:
        raise SystemExit(reason)


def verify(base, head, number, recipient):
    for revision in (base, head):
        require(re.fullmatch("[0-9a-f]{40}", revision), "Invalid revision")
    # Include build inputs, workflows, new files and policy changes. Only the
    # non-shipping README is exempt. Compare trees even for a stale branch.
    changes = subprocess.check_output(
        ["git", "diff", "--no-renames", "--name-only", "-z", base, head, "--"]
    )
    if not set(changes.split(b"\0")) - {b"", b"README.md"}:
        print("No protected changes.")
        return

    document = os.environ.get("MBH_DOCUMENT", "").encode()
    signature = os.environ.get("MBH_SIGNATURE", "")
    key = os.environ.get("MBH_AUTHOR_KEY", "")
    confirmation = os.environ.get("MBH_CONFIRMED_SHA256", "")
    require(document and signature, "Original signed authorisation required.")
    require(re.fullmatch(r"ssh-ed25519 [A-Za-z0-9+/]+=*", key),
            "Missing or invalid trusted author key.")
    require(hashlib.sha256(document).hexdigest() == confirmation,
            "Missing or mismatched independent author confirmation.")
    with tempfile.TemporaryDirectory() as directory:
        signers = Path(directory, "signers")
        sig = Path(directory, "approval.sig")
        signers.write_text("blutuxyz " + key + "\n")
        sig.write_text(signature.rstrip() + "\n")
        subprocess.run(["ssh-keygen", "-Y", "verify", "-f", str(signers),
                        "-I", "blutuxyz", "-n", "mbh-credits-v1", "-s", str(sig)],
                       input=document, check=True)

    def unique(pairs):
        require(len(dict(pairs)) == len(pairs), "Duplicate certificate field")
        return dict(pairs)

    data = json.loads(document, object_pairs_hook=unique)
    require(isinstance(data, dict), "Invalid certificate")
    scope = data.pop("scope", None)
    expires = data.pop("expires_utc", None)
    require(isinstance(scope, str) and scope.strip(), "Missing scope")
    require(data == dict(repository="blutuxyz/mbh-website", base=base, head=head,
                         pull_request=str(number), recipient=recipient,
                         decision="authorise-exact-diff"),
            "Certificate does not cover this change.")
    require(isinstance(expires, str) and datetime.datetime.strptime(
        expires, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=datetime.timezone.utc)
        > datetime.datetime.now(datetime.timezone.utc), "Expired approval")
    print("Signed authorisation verified.")


if __name__ == "__main__":
    verify(*(os.environ[k] for k in ("BASE", "HEAD_SHA", "PR", "RECIPIENT")))
