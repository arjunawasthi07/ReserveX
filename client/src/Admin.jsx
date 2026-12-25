import { useEffect, useState } from "react";
import { api } from "./api";

export default function Admin() {
  const [layouts, setLayouts] = useState([]);
  const [msg, setMsg] = useState("");
  const load = () =>
    api("/layouts")
      .then(setLayouts)
      .catch((e) => setMsg(e.message));
  useEffect(() => {
    load();
  }, []);

  async function submit(e, path, build) {
    e.preventDefault();
    const form = e.target;
    try {
      await api(path, build(Object.fromEntries(new FormData(form))));
      setMsg("Saved");
      form.reset();
      load();
    } catch (err) {
      setMsg(err.message);
    }
  }

  const input = "border p-2";
  return (
    <div className="flex max-w-sm flex-col gap-6">
      <form
        className="flex flex-col gap-2"
        onSubmit={(e) =>
          submit(e, "/layouts", (f) => ({
            name: f.name,
            rows: +f.rows,
            seatsPerRow: +f.seats,
          }))
        }
      >
        <input className={input} name="name" placeholder="Layout name" />
        <input className={input} name="rows" type="number" placeholder="Rows" />
        <input
          className={input}
          name="seats"
          type="number"
          placeholder="Seats per row"
        />
        <button className="border p-2">Create layout</button>
      </form>
      <form
        className="flex flex-col gap-2"
        onSubmit={(e) =>
          submit(e, "/shows", (f) => ({
            title: f.title,
            startsAt: new Date(f.startsAt).toISOString(),
            priceInPaise: Math.round(f.price * 100),
            layoutId: +f.layoutId,
          }))
        }
      >
        <input className={input} name="title" placeholder="Show title" />
        <input
          className={input}
          name="startsAt"
          type="datetime-local"
          required
        />
        <input
          className={input}
          name="price"
          type="number"
          placeholder="Price in rupees"
        />
        <select className={input} name="layoutId">
          {layouts.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
        <button className="border p-2">Create show</button>
      </form>
      <p>{msg}</p>
    </div>
  );
}
