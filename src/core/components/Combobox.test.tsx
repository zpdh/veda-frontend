import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Combobox } from "./Combobox";

function Harness({ onSelect }: { onSelect?: (value: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <Combobox
      label="Search players"
      placeholder="Type a name"
      value={value}
      onValueChange={setValue}
      options={[
        { value: "Alice", label: "Alice" },
        { value: "Bob", label: "Bob" },
      ]}
      onSelect={(option) => {
        setValue(option.value);
        onSelect?.(option.value);
      }}
      onSubmit={(submitted) => onSelect?.(submitted)}
    />
  );
}

describe("Combobox", () => {
  it("exposes combobox ARIA attributes and supports keyboard selection", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<Harness onSelect={onSelect} />);

    const input = screen.getByRole("combobox", { name: "Search players" });
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).toHaveAttribute("aria-autocomplete", "list");

    await user.type(input, "Al");
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Alice" })).toBeInTheDocument();

    await user.keyboard("{ArrowDown}");
    expect(input).toHaveAttribute("aria-activedescendant");
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("Alice");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("submits the typed value on Enter and closes on Escape", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<Harness onSelect={onSelect} />);

    const input = screen.getByRole("combobox", { name: "Search players" });
    await user.type(input, "Charlie{Enter}");
    expect(onSelect).toHaveBeenCalledWith("Charlie");

    await user.type(input, "x");
    expect(input).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });
});
