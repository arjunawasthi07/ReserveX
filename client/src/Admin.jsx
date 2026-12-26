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

  async function submit(e, path, build, done) {
    e.preventDefault();
    const form = e.target;
    try {
      await api(path, build(Object.fromEntries(new FormData(form))));
      setMsg(done);
      form.reset();
      load();
    } catch (err) {
      setMsg(err.message);
    }
  }

  return (
    <div>
      <h1>Admin</h1>
      {msg && <p className="panel mb-4">{msg}</p>}
      <div className="grid items-start gap-5 md:grid-cols-2">
        <form
          className="panel flex flex-col gap-3"
          onSubmit={(e) =>
            submit(
              e,
              "/layouts",
              (f) => ({ name: f.name, rows: +f.rows, seatsPerRow: +f.seats }),
              "Layout created",
            )
          }
        >
          <h2 className="text-xl font-semibold">New seat layout</h2>
          <input className="field" name="name" placeholder="Layout name" />
          <input
            className="field"
            name="rows"
            type="number"
            placeholder="Rows (1 to 26)"
          />
          <input
            className="field"
            name="seats"
            type="number"
            placeholder="Seats per row (1 to 30)"
          />
          <button className="btn">Create layout</button>
        </form>
        <form
          className="panel flex flex-col gap-3"
          onSubmit={(e) =>
            submit(
              e,
              "/shows",
              (f) => ({
                title: f.title,
                startsAt: new Date(f.startsAt).toISOString(),
                priceInPaise: Math.round(f.price * 100),
                layoutId: +f.layoutId,
              }),
              "Show created",
            )
          }
        >
          <h2 className="text-xl font-semibold">New show</h2>
          <input className="field" name="title" placeholder="Show title" />
          <input
            className="field"
            name="startsAt"
            type="datetime-local"
            required
          />
          <input
            className="field"
            name="price"
            type="number"
            placeholder="Price in rupees"
          />
          <select className="field" name="layoutId">
            {layouts.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          <button className="btn">Create show</button>
        </form>
      </div>
    </div>
  );
}
