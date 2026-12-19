import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { getPaginationItems } from "../lib/pagination";
import { Pagination } from "./Pagination";

describe("Pagination", () => {
  it("shows the visible range and calls onPageChange", async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();
    render(<Pagination page={2} total={60} limit={25} onPageChange={onPageChange} />);

    expect(screen.getByText("26–50")).toBeInTheDocument();
    expect(screen.getByText("60")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    await user.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it("disables boundary controls", () => {
    render(<Pagination page={1} total={10} limit={25} onPageChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("builds ellipsis ranges for long pagination", () => {
    expect(getPaginationItems(1, 10)).toEqual([1, 2, "ellipsis-end", 10]);
    expect(getPaginationItems(5, 10)).toEqual([
      1,
      "ellipsis-start",
      4,
      5,
      6,
      "ellipsis-end",
      10,
    ]);
    expect(getPaginationItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
  });
});
