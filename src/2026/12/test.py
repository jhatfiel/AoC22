import heapq
from argparse import ArgumentParser
from collections import deque
from pathlib import Path

WALL = "#"
EMPTY = "."

DIRECTIONS = [(-1, 0), (0, 1), (1, 0), (0, -1)]

Opening = tuple[str, int]
Summary = dict[tuple[Opening, Opening], int]
Node = tuple[int, int, str, int]


class Room:
    id: str
    recursive: list[list[str]]
    mundane: list[list[str]]

    def __init__(self, room_spec: str) -> None:
        id_part, recursive_part, mundane_part = room_spec.split("\n\n")

        self.id = id_part[6:7]
        self.recursive = [list(line) for line in recursive_part.splitlines()]
        self.mundane = [list(line) for line in mundane_part.splitlines()]

    def connects(self) -> list[tuple[tuple[Opening, Opening], int]]:
        openings = {
            "N": (0, len(self.mundane[0]) // 2),
            "W": (len(self.mundane) // 2, 0),
            "S": (len(self.mundane) - 1, len(self.mundane[0]) // 2),
            "E": (len(self.mundane) // 2, len(self.mundane[0]) - 1),
        }

        coords_to_side = {v: k for k, v in openings.items()}

        result = []

        def bfs(start: tuple[int, int]) -> list[tuple[tuple[int, int], int]]:
            found = []

            queue = deque([(start, 0)])
            visited = {start}

            while queue:
                curr, dist = queue.popleft()

                for di, dj in DIRECTIONS:
                    ni, nj, nd = curr[0] + di, curr[1] + dj, dist + 1

                    if ni < 0 or ni >= len(self.mundane) or nj < 0 or nj >= len(self.mundane[0]):
                        continue

                    if self.mundane[ni][nj] == WALL:
                        continue

                    if (ni, nj) in visited:
                        continue

                    if (ni, nj) in coords_to_side:
                        found.append(((ni, nj), nd))
                        continue

                    queue.append(((ni, nj), nd))
                    visited.add((ni, nj))

            return found

        for side, coords in openings.items():
            connects_to = bfs(coords)
            for next_coords, dist in connects_to:
                result.append((((side, 0), (coords_to_side[next_coords], 0)), dist))

        return result

    def print(self) -> None:
        print(f"Room '{self.id}':\n")
        print_room(self.recursive)
        print_room(self.mundane)


def summarize(
    room_id: str, level: int, rooms_by_id: dict[str, Room], memo: dict[tuple[str, int], Summary]
) -> Summary:
    if (room_id, level) in memo:
        return memo[(room_id, level)]

    if level == 0:
        summary = dict(rooms_by_id[room_id].connects())
    else:
        grid = rooms_by_id[room_id].recursive
        R = len(grid)
        child_size = R ** (level - 1)
        graph: dict[Node, list[tuple[Node, int]]] = {}

        for r in range(R):
            for c in range(R):
                child = summarize(grid[r][c], level - 1, rooms_by_id, memo)

                for (a, b), d in child.items():
                    src = (r, c, a[0], a[1])
                    dst = (r, c, b[0], b[1])

                    graph.setdefault(src, []).append((dst, d))

        for node in list(graph):
            r, c, side, offset = node
            if side == "E":
                w_node = (r, c + 1, "W", offset)
                if w_node in graph:
                    graph[node].append((w_node, 1))
                    graph[w_node].append((node, 1))
            if side == "S":
                n_node = (r + 1, c, "N", offset)
                if n_node in graph:
                    graph[node].append((n_node, 1))
                    graph[n_node].append((node, 1))

        def to_outer(node: Node) -> Opening | None:
            r, c, side, offset = node

            if side == "W" and c == 0:
                return ("W", r * child_size + offset)
            elif side == "E" and c == R - 1:
                return ("E", r * child_size + offset)
            elif side == "N" and r == 0:
                return ("N", c * child_size + offset)
            elif side == "S" and r == R - 1:
                return ("S", c * child_size + offset)
            else:
                return None

        summary = {}

        for src in graph:
            src_outer = to_outer(src)
            if src_outer is None:
                continue

            dist = {src: 0}
            heap = [(0, src)]

            while heap:
                d, u = heapq.heappop(heap)
                if d > dist[u]:
                    continue

                for v, w in graph[u]:
                    if d + w < dist.get(v, float("inf")):
                        dist[v] = d + w
                        heapq.heappush(heap, (d + w, v))

            for v, d in dist.items():
                v_outer = to_outer(v)

                if v_outer is not None and v != src:
                    summary[(src_outer, v_outer)] = d

    memo[(room_id, level)] = summary
    return summary


def print_room(room_layout: list[list[str]]) -> None:
    for line in room_layout:
        print("".join(line))
    print()


def deploy(
    room_layout: list[list[str]], rooms_by_id: dict[str, Room], mode: str
) -> list[list[str]]:
    room_size: int = len(next(iter(rooms_by_id.values())).mundane)
    n = len(room_layout) * room_size

    result = []
    for i in range(n):
        result.append([])
        for j in range(n):
            id = room_layout[i // room_size][j // room_size]
            layout = getattr(rooms_by_id[id], mode)
            result[i].append(layout[i % room_size][j % room_size])
    return result


def find_shortest_path_through(room_layout: list[list[str]]) -> int:
    n = len(room_layout)
    m = len(room_layout[0])

    start_tiles = [(i, 0) for i, line in enumerate(room_layout) if line[0] == EMPTY]
    queue = deque([(start, start, 0) for start in start_tiles])
    visited = {start: set() for start in start_tiles}

    while queue:
        start, curr, distance = queue.popleft()
        for di, dj in DIRECTIONS:
            ni, nj, next_distance = curr[0] + di, curr[1] + dj, distance + 1

            if ni < 0 or ni >= n or nj < 0 or nj >= m:
                continue

            if room_layout[ni][nj] == WALL:
                continue

            if (ni, nj) in visited[start]:
                continue

            if nj == m - 1 and room_layout[ni][nj] == EMPTY:
                return next_distance

            queue.append((start, (ni, nj), next_distance))
            visited[start].add((ni, nj))

    return -1


def part1(data: str) -> int:
    rooms = [Room(room_spec) for room_spec in data.split("\n\n\n")]
    rooms_by_id = {room.id: room for room in rooms}

    # brute-force approach, just needs more RAM :)
    # for room in rooms:
    #     print(room.connects())

    # workshop = rooms_by_id["T"].recursive

    # for _ in range(2):
    #     workshop = deploy(workshop, rooms_by_id, "recursive")

    # workshop = deploy(workshop, rooms_by_id, "mundane")

    # return find_shortest_path_through(workshop)

    summary = summarize("T", 9, rooms_by_id, {})
    return min(d for (a, b), d in summary.items() if a[0] == "W" and b[0] == "E")


def main() -> None:
    parser = ArgumentParser()
    parser.add_argument("input", type=Path)

    args = parser.parse_args()

    data = args.input.read_text().strip()

    print("Part 1:", part1(data))


if __name__ == "__main__":
    main()