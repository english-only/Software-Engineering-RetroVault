import json
import sqlite3
from pathlib import Path

from flask import Flask, jsonify, request

HERE = Path(__file__).resolve().parent
DB_PATH = HERE / "database" / "retrovault.db"
JSON_PATH = HERE.parent / "src" / "Database" / "Database.json"

SCHEMA = """
PRAGMA foreign_keys = ON;

CREATE TABLE genre (
    genre_id INTEGER PRIMARY KEY,
    family   TEXT NOT NULL,
    subgenre TEXT,
    UNIQUE (family, subgenre)
);

CREATE TABLE developer (
    developer_id INTEGER PRIMARY KEY,
    name         TEXT NOT NULL UNIQUE,
    link         TEXT
);

CREATE TABLE publisher (
    publisher_id INTEGER PRIMARY KEY,
    name         TEXT NOT NULL UNIQUE,
    link         TEXT
);

CREATE TABLE platform (
    platform_id INTEGER PRIMARY KEY,
    name        TEXT NOT NULL UNIQUE,
    link        TEXT
);

CREATE TABLE game (
    game_id      INTEGER PRIMARY KEY,
    title        TEXT NOT NULL,
    year         INTEGER,
    wiki_link    TEXT,
    genre_id     INTEGER NOT NULL REFERENCES genre(genre_id),
    developer_id INTEGER NOT NULL REFERENCES developer(developer_id),
    publisher_id INTEGER NOT NULL REFERENCES publisher(publisher_id),
    platform_id  INTEGER NOT NULL REFERENCES platform(platform_id)
);

CREATE INDEX idx_game_genre     ON game(genre_id);
CREATE INDEX idx_game_developer ON game(developer_id);
CREATE INDEX idx_game_publisher ON game(publisher_id);
CREATE INDEX idx_game_title     ON game(title);
"""

app = Flask(__name__)


# ---------------------------------------------------------------- database

def get_id(conn, table, column, name, link=None):
    """Insert a name if new, return its primary key."""
    conn.execute(f"INSERT OR IGNORE INTO {table} (name) VALUES (?)", (name,))
    if link:
        conn.execute(
            f"UPDATE {table} SET link = ? WHERE name = ? AND link IS NULL",
            (link, name),
        )
    return conn.execute(
        f"SELECT {column} FROM {table} WHERE name = ?", (name,)
    ).fetchone()[0]


def get_genre_id(conn, raw):
    family, _, sub = str(raw).partition("/")
    family, sub = family.strip(), (sub.strip() or None)
    conn.execute("INSERT OR IGNORE INTO genre (family, subgenre) VALUES (?, ?)", (family, sub))
    return conn.execute(
        "SELECT genre_id FROM genre WHERE family = ? AND subgenre IS ?", (family, sub)
    ).fetchone()[0]


def build_database():
    """Create and seed the database. Runs only when the file is missing."""
    games = json.loads(JSON_PATH.read_text(encoding="utf-8"))

    conn = sqlite3.connect(DB_PATH)
    try:
        conn.executescript(SCHEMA)
        for game in games:
            conn.execute(
                """INSERT INTO game (title, year, wiki_link, genre_id,
                                     developer_id, publisher_id, platform_id)
                   VALUES (?, ?, ?, ?, ?, ?, ?)""",
                (
                    game["Game"],
                    game.get("Year"),
                    game.get("GameLink"),
                    get_genre_id(conn, game["Genre"]),
                    get_id(conn, "developer", "developer_id", game["Dev"], game.get("DevLink")),
                    get_id(conn, "publisher", "publisher_id", game["Publisher"], game.get("PublisherLink")),
                    get_id(conn, "platform", "platform_id", game["Platform"], game.get("PlatformLink")),
                ),
            )
        conn.commit()
    finally:
        conn.close()

    print(f"Database created at {DB_PATH} with {len(games)} games.")


def connect():
    if not DB_PATH.exists():
        build_database()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


# ------------------------------------------------------------------- query

BASE = """
    SELECT g.game_id      AS id,
           g.title,
           g.year,
           g.wiki_link        AS wikiUrl,
           ge.family          AS genreFamily,
           ge.subgenre        AS genreSubgenre,
           d.name             AS developer,
           d.link             AS developerLink,
           p.name             AS publisher,
           p.link             AS publisherLink,
           pl.name            AS platform
    FROM game g
    JOIN genre     ge ON ge.genre_id    = g.genre_id
    JOIN developer d  ON d.developer_id = g.developer_id
    JOIN publisher p  ON p.publisher_id = g.publisher_id
    JOIN platform  pl ON pl.platform_id = g.platform_id
"""

# Sorting is chosen from this list, never from raw query input - putting a
# query parameter straight into ORDER BY is how SQL injection starts.
SORTABLE = {"title": "g.title", "year": "g.year",
            "developer": "d.name", "publisher": "p.name"}


def to_game(row):
    genre = row["genreFamily"]
    if row["genreSubgenre"]:
        genre = f"{genre}/{row['genreSubgenre']}"
    return {
        "id": row["id"], "Game": row["title"], "Year": row["year"],
        "Genre": genre, "Dev": row["developer"], "DevLink": row["developerLink"],
        "Publisher": row["publisher"], "PublisherLink": row["publisherLink"],
        "GameLink": row["wikiUrl"], "Platform": row["platform"],
    }


def query_games(where="", params=(), sort="title", order="asc"):
    sql = (
        f"{BASE} {where} ORDER BY {SORTABLE.get(sort, 'g.title')} "
        f"{'DESC' if order == 'desc' else 'ASC'} LIMIT 400"
    )
    with connect() as conn:
        rows = conn.execute(sql, (*params,)).fetchall()
    return [to_game(r) for r in rows]


# ------------------------------------------------------------------ routes

@app.get("/api/games")
def list_games():
    search = (request.args.get("search") or "").strip()
    genre = (request.args.get("genre") or "").strip()
    sort = request.args.get("sort", "title")
    order = request.args.get("order", "asc")

    if search:
        return jsonify(query_games("WHERE lower(g.title) LIKE ?",
                                   (f"%{search.lower()}%",), sort, order))
    if genre:
        return jsonify(query_games("WHERE lower(ge.family) = ?",
                                   (genre.lower(),), sort, order))
    return jsonify(query_games(sort=sort, order=order))


@app.get("/api/games/<int:game_id>")
def get_game(game_id):
    with connect() as conn:
        row = conn.execute(f"{BASE} WHERE g.game_id = ?", (game_id,)).fetchone()
    if row is None:
        return jsonify({"error": "Game not found"}), 404
    return jsonify(to_game(row))


@app.get("/api/genres")
def list_genres():
    with connect() as conn:
        rows = conn.execute(
            """SELECT ge.family AS name, COUNT(g.game_id) AS count
               FROM genre ge JOIN game g ON g.genre_id = ge.genre_id
               GROUP BY ge.family ORDER BY count DESC, name"""
        ).fetchall()
    return jsonify([dict(r) for r in rows])


@app.get("/api/publishers")
def list_publishers():
    with connect() as conn:
        rows = conn.execute(
            """SELECT p.name, COUNT(g.game_id) AS count
               FROM publisher p JOIN game g ON g.publisher_id = p.publisher_id
               GROUP BY p.publisher_id, p.name
               ORDER BY count DESC LIMIT 10"""
        ).fetchall()
    return jsonify([dict(r) for r in rows])


# The React dev server runs on a different port, so the browser needs
# permission to call this one. Two lines instead of a proxy config file.
@app.after_request
def allow_dev_origin(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    return response


if __name__ == "__main__":
    app.run(debug=True, port=5000)
