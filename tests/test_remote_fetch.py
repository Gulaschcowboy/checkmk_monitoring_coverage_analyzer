# Copyright (C) 2026 Alexander Wilms, Christian Wirtz
# SPDX-License-Identifier: GPL-2.0-only
"""Fetching agent output from remote sites: a slow host must not mark the
whole site as unavailable, real site errors still must."""

from __future__ import annotations

import unittest
from unittest import mock

from _harness import load_page_module

m = load_page_module()

_READ_TIMEOUT = (
    "HTTPSConnectionPool(host='remote.example', port=443): "
    "Read timed out. (read timeout=60)"
)
_CONNECT_TIMEOUT = (
    "HTTPSConnectionPool(host='remote.example', port=443): Max retries exceeded "
    "(Caused by ConnectTimeoutError(..., 'Connection to remote.example timed out. "
    "(connect timeout=60)'))"
)


def _ok(host_name: str, _config: object) -> object:
    return m._sections_from_result((True, "", b"<<<check_mk>>>\nVersion: x\n"), m.SRC_REMOTE_AUTOMATION)


def _collect(fetch, hosts=("h1", "slow", "h2", "h3")):  # type: ignore[no-untyped-def]
    with mock.patch.object(m, "_is_local_site", return_value=False), \
         mock.patch.object(m, "_remote_automation_config", return_value=(object(), None)), \
         mock.patch.object(m, "_remote_agent_sections", side_effect=fetch), \
         mock.patch.object(m, "_AGENT_OUTPUT_WORKERS", 1):
        return m._collect_agent_sections(list(hosts), {h: "remote" for h in hosts})


class RemoteFetchTest(unittest.TestCase):
    def test_read_timeout_affects_only_that_host(self) -> None:
        def fetch(host_name: str, config: object) -> object:
            if host_name == "slow":
                raise RuntimeError(_READ_TIMEOUT)
            return _ok(host_name, config)

        result = _collect(fetch)
        slow = result["slow"]
        self.assertTrue(slow.timed_out)
        self.assertFalse(slow.site_error)
        self.assertIn("no answer within", slow.error)
        for host in ("h1", "h2", "h3"):
            self.assertIsNone(result[host].error, host)
            self.assertIn("check_mk", result[host].sections)

    def test_connect_error_still_marks_whole_site(self) -> None:
        calls: list[str] = []

        def fetch(host_name: str, config: object) -> object:
            calls.append(host_name)
            raise RuntimeError(_CONNECT_TIMEOUT)

        result = _collect(fetch)
        self.assertEqual(calls, ["h1"])  # no further attempt per host
        for sections in result.values():
            self.assertTrue(sections.site_error)
            self.assertFalse(sections.timed_out)

    def test_is_read_timeout(self) -> None:
        self.assertTrue(m._is_read_timeout(RuntimeError(_READ_TIMEOUT)))
        self.assertFalse(m._is_read_timeout(RuntimeError(_CONNECT_TIMEOUT)))
        self.assertFalse(m._is_read_timeout(RuntimeError("401 Unauthorized")))


if __name__ == "__main__":
    unittest.main()
