"""Offline smoke tests with a throwaway key and isolated Git history."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

script = Path(__file__).with_name("verify-credits.py").resolve()


def run(*args, **kwargs):
    return subprocess.check_output(args, **kwargs).decode().strip()


def commit(file):
    Path(file).write_text("test")
    run("git", "add", file)
    run("git", "-c", "user.email=test@example.org", "-c", "user.name=Test",
        "commit", "-qm", "test")
    return run("git", "rev-parse", "HEAD")


def check(expected, **changes):
    result = subprocess.run([sys.executable, "-I", script], env=env | changes,
                            capture_output=True)
    if (result.returncode == 0) != expected:
        raise AssertionError(result.stderr)
    print("PASS", "allowed" if expected else "blocked", list(changes))


with tempfile.TemporaryDirectory() as tmp:
    os.chdir(tmp)
    run("git", "init", "-q")
    base = commit("LICENSE")
    docs = commit("README.md")
    head = commit("index.html")
    env = dict(PATH=os.environ["PATH"], BASE=base, HEAD_SHA=head, PR="1", RECIPIENT="client")
    check(True, HEAD_SHA=docs)
    check(False)
    check(False, MBH_DOCUMENT="I have permission")
    run("ssh-keygen", "-q", "-t", "ed25519", "-N", "", "-f", "key")
    env["MBH_AUTHOR_KEY"] = " ".join(Path("key.pub").read_text().split()[:2])

    def sign(expires):
        doc = json.dumps(dict(repository="blutuxyz/mbh-website", base=base, head=head,
                              recipient="client", pull_request="1", scope="test footer",
                              decision="authorise-exact-diff", expires_utc=expires))
        env.update(MBH_DOCUMENT=doc, MBH_CONFIRMED_SHA256=hashlib.sha256(doc.encode()).hexdigest(),
                   MBH_SIGNATURE=run("ssh-keygen", "-Y", "sign", "-f", "key", "-n",
                                     "mbh-credits-v1", input=doc.encode()))

    sign("2099-01-01T00:00:00Z")
    check(True)
    check(False, MBH_CONFIRMED_SHA256="")
    check(False, MBH_SIGNATURE="fake")
    check(False, PR="2")
    check(False, RECIPIENT="other")
    check(False, HEAD_SHA=commit("new.css"))
    check(False, BASE=docs)
    sign("2020-01-01T00:00:00Z")
    check(False)
