import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Offline from "../Offline";
import NotFound from "../NotFound";
import LoadingSpinner from "../../components/LoadingSpinner";
import { ToastProvider } from "../../components/Toast";
import { useToast } from "../../context/ToastContext";
import { LanguageProvider } from "../../i18n";

function ToastTestTrigger() {
  const { addToast } = useToast();
  return (
    <button onClick={() => addToast("Movie added successfully", "success", 3000)}>
      Trigger Toast
    </button>
  );
}

function renderWithProviders(ui) {
  return render(
    <LanguageProvider>
      <MemoryRouter>
        <ToastProvider>{ui}</ToastProvider>
      </MemoryRouter>
    </LanguageProvider>,
  );
}

describe("System & Recovery States (Phase 7)", () => {
  describe("Offline Page", () => {
    it("renders offline status heading and clear recovery actions", () => {
      renderWithProviders(<Offline />);

      expect(screen.getByRole("heading", { name: /You're Offline/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Try Again/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Go to Home/i })).toHaveAttribute("href", "/");
    });
  });

  describe("NotFound Page", () => {
    it("renders 404 visual and navigation back to home", () => {
      renderWithProviders(<NotFound />);

      expect(screen.getByText("404")).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: /Page Not Found/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Back to Home/i })).toHaveAttribute("href", "/");
    });
  });

  describe("LoadingSpinner", () => {
    it("provides accessible role and loading announcement", () => {
      render(<LoadingSpinner size="md" />);

      const spinner = screen.getByRole("status");
      expect(spinner).toHaveAttribute("aria-label", "Loading");
      expect(screen.getByText("Loading...")).toBeInTheDocument();
    });
  });

  describe("Toast Notifications", () => {
    it("renders toast message and allows explicit dismissal", () => {
      renderWithProviders(<ToastTestTrigger />);

      const triggerBtn = screen.getByRole("button", { name: "Trigger Toast" });
      fireEvent.click(triggerBtn);

      expect(screen.getByText("Movie added successfully")).toBeInTheDocument();

      const dismissBtn = screen.getByRole("button", { name: "Dismiss notification" });
      fireEvent.click(dismissBtn);

      expect(screen.queryByText("Movie added successfully")).not.toBeInTheDocument();
    });
  });
});
