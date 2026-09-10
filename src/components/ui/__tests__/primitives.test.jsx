import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, IconButton } from "../Button";
import { Card } from "../Card";
import { Badge } from "../Badge";
import { Field, Input, Textarea } from "../Input";
import { Skeleton, StatusMessage, Progress } from "../Status";
import { Dialog } from "../Dialog";

describe("UI Primitives", () => {
  describe("Button & IconButton", () => {
    it("renders Button and handles click events", async () => {
      const handleClick = vi.fn();
      render(<Button onClick={handleClick}>Watch Movie</Button>);

      const btn = screen.getByRole("button", { name: "Watch Movie" });
      expect(btn).toBeInTheDocument();
      await userEvent.click(btn);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it("disables Button and indicates aria-busy when isLoading is true", () => {
      render(<Button isLoading>Submitting</Button>);
      const btn = screen.getByRole("button", { name: "Submitting" });
      expect(btn).toBeDisabled();
      expect(btn).toHaveAttribute("aria-busy", "true");
    });

    it("requires and applies accessible label for IconButton", async () => {
      const handleClick = vi.fn();
      render(
        <IconButton
          icon={<span data-testid="icon">X</span>}
          aria-label="Dismiss modal"
          onClick={handleClick}
        />
      );
      const btn = screen.getByRole("button", { name: "Dismiss modal" });
      expect(btn).toBeInTheDocument();
      await userEvent.click(btn);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("Card", () => {
    it("renders as card container and supports data-interactive", () => {
      const { rerender } = render(<Card>Normal content</Card>);
      expect(screen.getByText("Normal content")).toBeInTheDocument();

      rerender(<Card interactive>Interactive item</Card>);
      const card = screen.getByText("Interactive item");
      expect(card).toHaveAttribute("data-interactive", "true");
    });
  });

  describe("Badge", () => {
    it("renders badge with appropriate variant class", () => {
      render(<Badge variant="quality">1080p</Badge>);
      const badgeText = screen.getByText("1080p");
      expect(badgeText).toBeInTheDocument();
      expect(badgeText.parentElement.className).toContain("font-mono");
    });
  });

  describe("Field, Input, Textarea", () => {
    it("connects label and error via aria-describedby", () => {
      render(
        <Field id="movie-url" label="Movie Link" error="Invalid URL entered">
          {({ id, errorId, hasError }) => (
            <Input id={id} error={hasError} aria-describedby={errorId} />
          )}
        </Field>
      );

      const input = screen.getByLabelText(/Movie Link/i);
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(input).toHaveAttribute("aria-describedby", "movie-url-error");
      expect(screen.getByRole("alert")).toHaveTextContent("Invalid URL entered");
    });

    it("toggles password visibility on reveal button click", async () => {
      render(<Input type="password" placeholder="Enter password" />);
      const input = screen.getByPlaceholderText("Enter password");
      expect(input).toHaveAttribute("type", "password");

      const toggleBtn = screen.getByRole("button", { name: /Show password/i });
      await userEvent.click(toggleBtn);
      expect(input).toHaveAttribute("type", "text");

      const hideBtn = screen.getByRole("button", { name: /Hide password/i });
      await userEvent.click(hideBtn);
      expect(input).toHaveAttribute("type", "password");
    });

    it("renders Textarea with disabled state", () => {
      render(<Textarea disabled placeholder="Notes" />);
      expect(screen.getByPlaceholderText("Notes")).toBeDisabled();
    });
  });

  describe("Status, Skeleton, Progress", () => {
    it("renders StatusMessage with correct role", () => {
      render(<StatusMessage type="danger" title="Fetch Failed" />);
      expect(screen.getByRole("alert")).toBeInTheDocument();

      render(<StatusMessage type="info" title="Update Available" />);
      expect(screen.getByRole("status")).toBeInTheDocument();
    });

    it("renders Progress with semantic attributes", () => {
      render(<Progress value={45} max={100} label="Download Progress" showLabel />);
      const progressbar = screen.getByRole("progressbar");
      expect(progressbar).toHaveAttribute("aria-valuenow", "45");
      expect(progressbar).toHaveAttribute("aria-valuemin", "0");
      expect(progressbar).toHaveAttribute("aria-valuemax", "100");
      expect(screen.getByText("45%")).toBeInTheDocument();
    });

    it("renders Skeleton with aria-hidden", () => {
      const { container } = render(<Skeleton width={120} height={20} />);
      const el = container.firstChild;
      expect(el).toHaveAttribute("aria-hidden", "true");
      expect(el.className).toContain("skeleton");
    });
  });

  describe("Dialog", () => {
    it("renders when open, sets aria-modal, and responds to Escape", async () => {
      const handleClose = vi.fn();
      render(
        <Dialog isOpen={true} onClose={handleClose} title="Confirm Extraction">
          <p>Dialog Body</p>
        </Dialog>
      );

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: "Confirm Extraction" })).toBeInTheDocument();

      await userEvent.keyboard("{Escape}");
      expect(handleClose).toHaveBeenCalled();
    });

    it("does not render when closed", () => {
      render(
        <Dialog isOpen={false} onClose={vi.fn()} title="Hidden">
          <p>Should not show</p>
        </Dialog>
      );
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
