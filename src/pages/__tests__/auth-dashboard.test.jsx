import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Admin from "../Admin";
import DashboardHeader from "../../components/dashboard/DashboardHeader";
import CatalogStats from "../../components/dashboard/CatalogStats";
import CatalogToolbar from "../../components/dashboard/CatalogToolbar";
import SelectionToolbar from "../../components/dashboard/SelectionToolbar";
import ConfirmDialog from "../../components/ConfirmDialog";
import { LanguageProvider } from "../../i18n";
import { AuthContext } from "../../context/AuthContext";
import { ToastProvider } from "../../components/Toast";

const mockAuthValue = {
  authenticated: false,
  user: null,
  loading: false,
  login: vi.fn().mockResolvedValue({ success: true, user: { id: "1", email: "admin@test.com" } }),
  logout: vi.fn(),
  register: vi.fn().mockResolvedValue({ success: true, user: { id: "2", email: "new@test.com" } }),
};

function renderWithProviders(ui, auth = mockAuthValue) {
  return render(
    <LanguageProvider>
      <AuthContext.Provider value={auth}>
        <ToastProvider>
          <MemoryRouter>{ui}</MemoryRouter>
        </ToastProvider>
      </AuthContext.Provider>
    </LanguageProvider>,
  );
}

describe("Authentication & Dashboard Administration", () => {
  describe("Admin Authentication", () => {
    it("renders sign in fields with visible labels and submit button", () => {
      renderWithProviders(<Admin />);

      expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^Password/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Sign In/i })).toBeInTheDocument();
    });

    it("toggles to sign up mode and renders username field", () => {
      renderWithProviders(<Admin />);

      const toggleButton = screen.getByRole("button", { name: /Sign Up/i });
      fireEvent.click(toggleButton);

      expect(screen.getByLabelText(/Username/i)).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: /Create Account/i })).toBeInTheDocument();
    });

    it("validates empty fields and shows inline errors", async () => {
      renderWithProviders(<Admin />);

      const submitButton = screen.getByRole("button", { name: /Sign In/i });
      fireEvent.click(submitButton);

      expect(await screen.findByText(/Email is required/i)).toBeInTheDocument();
      expect(await screen.findByText(/Password is required/i)).toBeInTheDocument();
    });

    it("submits login when fields are filled correctly", async () => {
      const authMock = { ...mockAuthValue, login: vi.fn().mockResolvedValue({ success: true }) };
      renderWithProviders(<Admin />, authMock);

      fireEvent.change(screen.getByLabelText(/Email/i), {
        target: { value: "test@example.com" },
      });
      fireEvent.change(screen.getByLabelText(/^Password/i), {
        target: { value: "password123" },
      });

      const submitButton = screen.getByRole("button", { name: /Sign In/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(authMock.login).toHaveBeenCalledWith("test@example.com", "password123");
      });
    });
  });

  describe("Dashboard Components", () => {
    it("renders DashboardHeader with admin badge", () => {
      renderWithProviders(<DashboardHeader />);

      expect(screen.getByText("Dashboard")).toBeInTheDocument();
      expect(screen.getByText("Admin")).toBeInTheDocument();
    });

    it("renders CatalogStats with formatted numbers", () => {
      renderWithProviders(<CatalogStats totalMovies={1250} thisMonthCount={42} />);

      expect(screen.getByText("1,250")).toBeInTheDocument();
      expect(screen.getByText("42")).toBeInTheDocument();
      expect(screen.getByText("Active")).toBeInTheDocument();
    });

    it("handles CatalogToolbar view mode toggles", () => {
      const onViewModeChange = vi.fn();
      const onToggleSelectMode = vi.fn();

      renderWithProviders(
        <CatalogToolbar
          viewMode="list"
          onViewModeChange={onViewModeChange}
          isSelectMode={false}
          onToggleSelectMode={onToggleSelectMode}
          onOpenBulkUpload={vi.fn()}
          onOpenAddMovie={vi.fn()}
        />,
      );

      const gridButton = screen.getByRole("button", { name: /Grid view/i });
      fireEvent.click(gridButton);
      expect(onViewModeChange).toHaveBeenCalledWith("grid");

      const selectButton = screen.getByRole("button", { name: /Select/i });
      fireEvent.click(selectButton);
      expect(onToggleSelectMode).toHaveBeenCalled();
    });

    it("renders SelectionToolbar with count and triggers action", () => {
      const onDeleteSelected = vi.fn();
      const onSelectAll = vi.fn();

      renderWithProviders(
        <SelectionToolbar
          selectedCount={3}
          totalOnPage={10}
          isAllSelected={false}
          onSelectAll={onSelectAll}
          onCancel={vi.fn()}
          onDeleteSelected={onDeleteSelected}
        />,
      );

      expect(screen.getByText("3 selected")).toBeInTheDocument();

      const deleteBtn = screen.getByRole("button", { name: /Delete \(3\)/i });
      fireEvent.click(deleteBtn);
      expect(onDeleteSelected).toHaveBeenCalled();
    });

    it("renders ConfirmDialog and triggers confirmation", () => {
      const onConfirm = vi.fn();
      const onClose = vi.fn();

      renderWithProviders(
        <ConfirmDialog
          isOpen={true}
          onClose={onClose}
          onConfirm={onConfirm}
          title="Delete Movie?"
          message="Are you sure you want to delete this film?"
        />,
      );

      expect(screen.getByText("Delete Movie?")).toBeInTheDocument();
      expect(screen.getByText("Are you sure you want to delete this film?")).toBeInTheDocument();

      const confirmBtn = screen.getByRole("button", { name: "Delete" });
      fireEvent.click(confirmBtn);
      expect(onConfirm).toHaveBeenCalled();
    });
  });
});
