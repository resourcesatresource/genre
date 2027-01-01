// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axios from "axios";
import UserProvider from "../src/components/UserProvider";
import ProtectedRoutes from "../src/navigation/protected-routes";
import { EmailFlow, Recovery } from "../src/EmailFlow";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});
function visit(path, verificationRequired = true) {
  localStorage.setItem("genre-auth", JSON.stringify({ token: "old" }));
  const request = vi.spyOn(axios, "post").mockResolvedValue({
    data: { verificationRequired, user: { email: "old@example.com" } },
  });
  render(
    <UserProvider>
      <MemoryRouter
        initialEntries={[path]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/recover" element={<Recovery />} />
          <Route element={<ProtectedRoutes />}>
            <Route path="/me" element={<p>Private page</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </UserProvider>,
  );
  return request;
}
test("verified users retain direct access to private pages", async () => {
  visit("/me", false);
  expect(await screen.findByText("Private page")).toBeTruthy();
  expect(screen.queryByText("Verify your email")).toBeNull();
});
test("recovery stays visible while verification is pending", async () => {
  await act(async () => {
    visit("/recover");
  });
  expect(screen.getByText("Recover a previous account")).toBeTruthy();
});
test("private routes stay gated and stale errors cannot log out another tab", async () => {
  const request = visit("/me");
  expect(await screen.findByText("Verify your email")).toBeTruthy();
  expect(screen.queryByText("Private page")).toBeNull();
  let reject;
  request.mockImplementationOnce(
    () =>
      new Promise((_, fail) => {
        reject = fail;
      }),
  );
  fireEvent(window, new Event("focus"));
  localStorage.setItem("genre-auth", JSON.stringify({ token: "new" }));
  await act(async () => reject({ response: { status: 401 } }));
  expect(JSON.parse(localStorage.getItem("genre-auth")).token).toBe("new");
});

test("correcting an occupied address requires a second explicit confirmation", async () => {
  const done = vi.fn();
  const send = vi.spyOn(globalThis, "fetch");
  for (const data of [
    { challengeId: "ticket" },
    { id: "confirmReclaim" },
    { token: "new" },
  ])
    send.mockResolvedValueOnce({ ok: !data.id, json: async () => data });
  render(
    <EmailFlow
      purpose="account"
      token="old"
      current="typo@example.com"
      done={done}
    />,
  );
  fireEvent.change(screen.getByLabelText("Email address"), {
    target: { value: "correct@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Current password"), {
    target: { value: "original" },
  });
  fireEvent.click(screen.getByText("Send code"));
  fireEvent.change(await screen.findByLabelText("Verification code"), {
    target: { value: "001234" },
  });
  fireEvent.click(screen.getByText("Verify email"));
  const confirm = await screen.findByText("Claim address for this account");
  expect(done).not.toHaveBeenCalled();
  expect(JSON.parse(String(send.mock.calls[1][1]?.body))).not.toHaveProperty(
    "reclaim",
  );
  fireEvent.click(confirm);
  await waitFor(() => expect(done).toHaveBeenCalledTimes(1));
  expect(JSON.parse(String(send.mock.calls[2][1]?.body))).toEqual({
    purpose: "account",
    challengeId: "ticket",
    code: "001234",
    reclaim: true,
  });
});
