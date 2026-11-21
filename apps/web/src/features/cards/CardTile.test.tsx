import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CardTile } from "./CardTile";

const card = {
  id: "en:base1-4",
  language: "en",
  set_id: "base1",
  name: "Charizard",
  number: "4",
  image_path: null,
  image_hires_url: null,
};

describe("CardTile", () => {
  it("sets a status on click", async () => {
    const onStatusChange = vi.fn();
    render(<CardTile card={card} onStatusChange={onStatusChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Have" }));
    expect(onStatusChange).toHaveBeenCalledWith("have");
  });

  it("clears the status when the active option is clicked again", async () => {
    const onStatusChange = vi.fn();
    render(<CardTile card={card} status="want" onStatusChange={onStatusChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Want" }));
    expect(onStatusChange).toHaveBeenCalledWith(null);
  });

  it("opens the card viewer", async () => {
    const onOpen = vi.fn();
    render(<CardTile card={card} onStatusChange={vi.fn()} onOpen={onOpen} />);
    await userEvent.click(screen.getByRole("button", { name: "View Charizard" }));
    expect(onOpen).toHaveBeenCalled();
  });
});
