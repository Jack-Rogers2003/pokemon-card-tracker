import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../auth/AuthContext";
import { RegisterPage, passwordStrength } from "./RegisterPage";

function setup() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <AuthProvider>
          <RegisterPage />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("RegisterPage", () => {
  it("keeps submit disabled until the form is valid", async () => {
    setup();
    const submit = screen.getByRole("button", { name: "Create account" });
    expect(submit).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Email"), "a@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "correct-horse-1");
    await userEvent.type(screen.getByLabelText("Confirm password"), "correct-horse-1");
    expect(submit).toBeEnabled();
  });

  it("flags mismatched passwords", async () => {
    setup();
    await userEvent.type(screen.getByLabelText("Password"), "correct-horse-1");
    await userEvent.type(screen.getByLabelText("Confirm password"), "different");
    await userEvent.tab();
    expect(screen.getByText("Passwords do not match.")).toBeInTheDocument();
  });
});

describe("passwordStrength", () => {
  it("scores passwords", () => {
    expect(passwordStrength("short")).toBe(0);
    expect(passwordStrength("alllowercase")).toBe(1);
    expect(passwordStrength("Mixed123")).toBe(2);
    expect(passwordStrength("Mixed-and-long-123")).toBe(3);
  });
});
