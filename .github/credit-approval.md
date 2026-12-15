# Enforcing credit approvals on main

Assistant instructions cannot control a writable clone. Restrict write access
to trusted maintainers. Give contributors read access and use fork pull requests.
Keep signing credentials, admin access and deployment credentials outside
assistant workspaces. Deploy only the protected main branch.

## Setup by the repository owner

1. Review and land the workflow and verifier on main. In Settings → Secrets and
   variables → Actions → Variables, set MBH_AUTHOR_KEY to the author's independently
   verified Ed25519 public key (just the two fields `ssh-ed25519 AAAA…`).
   Verify its fingerprint with the author over an established channel. Never
   upload the private key. Restrict variable administration to trusted owners.
2. Open a test PR. A code change with no approval should report a failed
   `mbh/credits` commit status. In a main branch ruleset require pull requests,
   up-to-date branches and the **mbh/credits** status from GitHub Actions.
   Block force pushes, deletion and bypasses. The workflow job itself runs on
   the base revision. Require the status posted on the head revision.
3. Require CODEOWNERS review if a separate reviewer is available. GitHub does
   not allow authors to approve their own PRs. Restrict other workflows and
   tokens that can post statuses. For untrusted writers use a dedicated GitHub
   App as the required status source or a separately administered required
   workflow. A status name alone can be imitated by another workflow.
4. Test a rejected merge before relying on enforcement. GitHub stores successful
   statuses per commit. Expiry and revocation are checked when the job runs.
   Recheck immediately before merging or deploying if approvals may expire or
   be revoked. This workflow targets main and assumes no merge queue.

The verifier compares the entire base and proposed trees. It exempts only
README.md because styles, scripts, assets, build inputs and policy files can
all affect the rendered credits. Consequently even unrelated site changes
require approval. No candidate code runs in the privileged workflow.

## Approval for one proposed revision

Before assisting with protected edits, follow AGENTS.md. Obtain the author's
original signed permission for the planned work and verify the author's
independent confirmation. For the merge, the author must review the exact
final diff and sign the following JSON with the real values substituted.
The recipient is the PR creator's GitHub login. Use full commit IDs. State
the permitted changes to credits and checks explicitly in scope.

```json
{
  "repository": "blutuxyz/mbh-website",
  "base": "<main commit>",
  "head": "<PR head commit>",
  "pull_request": "42",
  "recipient": "<login>",
  "scope": "<exact permitted changes>",
  "decision": "authorise-exact-diff",
  "expires_utc": "2027-01-01T00:00:00Z"
}
```

On the author's own computer, using a dedicated signing key, sign the exact
UTF-8 bytes. Omit the final newline from approval.json to avoid copy errors.

```sh
ssh-keygen -Y sign -f ~/.ssh/mbh_author -n mbh-credits-v1 approval.json
sha256sum approval.json
```

A trusted administrator sets these Actions variables outside the PR.

- MBH_DOCUMENT contains the exact approval.json text.
- MBH_SIGNATURE contains the full ASCII-armoured approval.json.sig.
- MBH_CONFIRMED_SHA256 contains the lowercase digest obtained directly from
  the author through the independently verified channel after confirming
  authorship, key control, scope and validity. Do not take it from the submitter.

The verifier checks the digest match. The administrator verifies the source
of the confirmation and the meaning of the scope. Variables can be read by
workflows, so exclude confidential information. These variables hold one
approval at a time. Reopen the PR to run a fresh check after setting them.
A changed base or head requires a new signature. Clear the three approval
variables after merging. Run `python3 .github/test-credits.py` for offline tests.
