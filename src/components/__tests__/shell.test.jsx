import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Layout from "../Layout";
import Navbar from "../Navbar";
import { LanguageProvider } from "../../i18n";
import { AuthContext } from "../../context/AuthContext";

const mockAuthValue = {
  authenticated: false,
  user: null,
  loading: false,
  login: vi.fn(),
  logout: vi.fn(),
  register: vi.fn(),
};

function renderWithProviders(ui, { route = "/", auth = mockAuthValue } = {}) {
  return render(
    <LanguageProvider>
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </LanguageProvider>
  );
}

describe("Application Shell & Navigation (Phase 2)", () => {
  it("renders skip link and main landmark with route focusability", () => {
    renderWithProviders(
      <Layout>
        <div>Content</div>
      </Layout>
    );

    const skipLink = screen.getByRole("link", { name: /Skip to main content/i });
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute("href", "#main-content");

    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main-content");
    expect(main).toHaveAttribute("tabindex", "-1");
  });

  it("marks current destination with aria-current='page'", () => {
    renderWithProviders(<Navbar />, { route: "/" });

    const homeLink = screen.getByRole("link", { name: "Home" });
    expect(homeLink).toHaveAttribute("aria-current", "page");
  });

  it("toggles language and updates document lang and dir attributes", async () => {
    renderWithProviders(<Navbar />);

    const langToggle = screen.getAllByRole("button", {
      name: /Switch language to Arabic/i,
    })[0];
    expect(langToggle).toBeInTheDocument();

    await userEvent.click(langToggle);

    expect(document.documentElement.lang).toBe("ar");
    expect(document.documentElement.dir).toBe("rtl");

    const switchedToggle = screen.getAllByRole("button", {
      name: /تبديل اللغة إلى الإنجليزية/i,
    })[0];
    expect(switchedToggle).toBeInTheDocument();

    // Switch back to English
    await userEvent.click(switchedToggle);
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
  });

  it("exposes mobile menu state with aria-expanded and aria-controls", async () => {
    renderWithProviders(<Navbar />);

    const menuButton = screen.getByRole("button", {
      name: /Open navigation menu/i,
    });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).toHaveAttribute("aria-controls", "mobile-navigation");

    await userEvent.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");
  });
});
