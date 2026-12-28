import Fuse from "fuse.js";
import { useEffect, useRef, useState, useMemo } from "react";
import Card from "@components/Card";
import slugify from "@utils/slugify";
import type { CollectionEntry } from "astro:content";

type SearchItem = {
  title: string;
  description: string;
  data: CollectionEntry<"blog">["data"];
};
interface Props {
  searchList: SearchItem[];
}

export default function SearchBar({ searchList }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputVal, setInputVal] = useState("");
  const fuse = useMemo(
    () =>
      new Fuse(searchList, {
        keys: ["title", "description", "data.tags"],
        threshold: 0.4,
        minMatchCharLength: 2,
      }),
    [searchList]
  );
  const results = inputVal.length > 1 ? fuse.search(inputVal) : [];
  useEffect(() => {
    const value = new URLSearchParams(location.search).get("q") || "";
    setInputVal(value);
  }, []);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (inputVal) params.set("q", inputVal);
    else params.delete("q");
    const query = params.size ? `?${params}` : "";
    history.replaceState(history.state, "", `${location.pathname}${query}`);
  }, [inputVal]);
  return (
    <>
      <label className="search-field">
        <span aria-hidden="true">⌕</span>
        <input
          aria-label="Search articles"
          ref={inputRef}
          autoFocus
          value={inputVal}
          onChange={e => setInputVal(e.currentTarget.value)}
          placeholder="Search titles, descriptions and tags…"
          type="search"
          autoComplete="off"
        />
      </label>
      <div className="search-status" aria-live="polite">
        {inputVal.length > 1
          ? `${results.length} result${results.length === 1 ? "" : "s"} for “${inputVal}”`
          : "Type at least two characters to begin."}
      </div>
      <ul className="search-results">
        {results.map(({ item }) => (
          <Card
            key={slugify(item.data)}
            href={`/posts/${slugify(item.data)}`}
            frontmatter={item.data}
          />
        ))}
      </ul>
    </>
  );
}
