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
import Profile from "../src/pages/profile";

vi.mock("../src/pages/profile/bio-editor", () => ({
  default: () => null,
}));

vi.mock("../src/components/AvatarUpload", () => ({
  default: () => null,
}));

const mockVerifyTokenResponse = {
  data: {
    status: "OK",
    user: {
      _id: "user-1",
      name: "Alice",
      email: "old@example.com",
      isAdmin: false,
    },
  },
  error: null,
  loading: false,
  execute: vi.fn(),
  success: true,
  errorKind: null,
};

const mockEmptyHttpsResponse = {
  data: null,
  error: null,
  loading: false,
  execute: vi.fn(),
  success: null,
  errorKind: null,
};

vi.mock("../src/hooks/use-https", () => ({
  usePatch: () => mockEmptyHttpsResponse,
  usePost: (path) => {
    if (path === "/api/auth/verify-token") {
      return mockVerifyTokenResponse;
    }
    return mockEmptyHttpsResponse;
  },
}));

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

test("profile opens unified change email and change password modals", async () => {
  localStorage.setItem(
    "genre-auth",
    JSON.stringify({
      token: "old-token",
      user: "old@example.com",
      _id: "user-1",
      name: "Alice",
    }),
  );
  vi.spyOn(axios, "post").mockImplementation(async (_url, body) => ({
    data: {
      verificationRequired: false,
      user: {
        _id: "user-1",
        name: "Alice",
        email:
          body?.token === "new-token" ? "new@example.com" : "old@example.com",
        isAdmin: false,
      },
    },
  }));
  const send = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ challengeId: "ticket-1" }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        token: "new-token",
        user: {
          _id: "user-1",
          name: "Alice",
          email: "new@example.com",
          isAdmin: false,
        },
      }),
    });

  const { container } = render(
    <UserProvider>
      <MemoryRouter
        initialEntries={["/me"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Profile />
      </MemoryRouter>
    </UserProvider>,
  );

  expect(container.querySelector("details.email-help")).toBeNull();
  const changeButtons = await screen.findAllByRole("button", {
    name: "Change",
  });
  expect(changeButtons).toHaveLength(2);

  fireEvent.click(changeButtons[0]);
  expect(await screen.findByText("Current email:")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("New email address"), {
    target: { value: "new@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Current password"), {
    target: { value: "secret123" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send code" }));
  fireEvent.change(await screen.findByLabelText("Verification code"), {
    target: { value: "123456" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Verify email" }));

  await waitFor(() =>
    expect(screen.queryByRole("dialog")).toBeNull(),
  );
  expect(await screen.findByText("new@example.com")).toBeTruthy();
  expect(send).toHaveBeenCalledTimes(2);

  fireEvent.click(changeButtons[1]);
  expect(await screen.findByLabelText("Current Password")).toBeTruthy();
  expect(screen.getByLabelText("New Password")).toBeTruthy();
  expect(screen.getByLabelText("Confirm New Password")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});
