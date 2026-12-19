import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CollectionPage } from "./CollectionPage";

vi.mock("../features/cards/useCards", () => ({
  useCollection: () => ({
    statuses: {},
    counts: { have: 25, want: 4 },
    setStatus: vi.fn(),
  }),
  useCollectionCards: () => ({
    data: [],
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
  useCollectionProgress: () => ({
    data: [{ language: "en", set_id: "base1", total: 100, have: 25, want: 4 }],
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
}));

describe("CollectionPage", () => {
  it("announces accessible progress for each card set", () => {
    render(
      <MemoryRouter>
        <CollectionPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("progressbar", { name: "en base1 collection progress" }),
    ).toHaveAttribute("aria-valuenow", "25");
    expect(screen.getByText("25 / 100 owned")).toBeInTheDocument();
    expect(screen.getByText("4 wanted · 25% collected")).toBeInTheDocument();
  });
});
