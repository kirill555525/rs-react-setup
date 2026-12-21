import { useState, type SubmitEvent } from 'react';

export function SearchForm({
  initialSearch,
  onSearch,
}: {
  initialSearch: string;
  onSearch: (value: string) => void;
}) {
  const [value, setValue] = useState(initialSearch);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(value);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Search by name
        <input type="text" value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      <button type="submit">Search</button>
    </form>
  );
}
