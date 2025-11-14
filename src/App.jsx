import { useState, useEffect } from "react";

const API_URL = "http://localhost:3000";

function App() {
  const [cliente, setCliente] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [personas, setPersonas] = useState(2);
  const [preferencia, setPreferencia] = useState("interior");

  const [mesaSugerida, setMesaSugerida] = useState(null);
  const [reservas, setReservas] = useState([]);
  const [mensaje, setMensaje] = useState("");

  // Cargar reservas activas al iniciar
  useEffect(() => {
    fetch(`${API_URL}/reservas`)
      .then((r) => r.json())
      .then(setReservas)
      .catch(() => {});
  }, []);

  const getFechaHoraISO = () => {
    if (!fecha || !hora) return null;
    return `${fecha}T${hora}:00`;
  };

  const manejarSugerirMesa = async () => {
    setMensaje("");
    setMesaSugerida(null);

    const fechaHora = getFechaHoraISO();
    if (!cliente || !fechaHora || !personas) {
      setMensaje("Completa cliente, fecha, hora y personas.");
      return;
    }

    try {
      const params = new URLSearchParams({
        personas: personas.toString(),
        preferencia,
        fechaHora,
      });

      const resp = await fetch(`${API_URL}/reservas/sugerencia?${params}`);
      const data = await resp.json();

      if (!resp.ok) {
        setMensaje(data.message || "No hay mesas disponibles");
        return;
      }

      setMesaSugerida(data);
      setMensaje(`Mesa sugerida: #${data.id}, ${data.tipo}, cap. ${data.capacidad}`);
    } catch (e) {
      setMensaje("Error al pedir sugerencia.");
    }
  };

  const manejarGuardarReserva = async () => {
    setMensaje("");

    const fechaHora = getFechaHoraISO();
    if (!cliente || !fechaHora || !personas || !mesaSugerida) {
      setMensaje("Necesitas cliente, fecha/hora, personas y una mesa sugerida.");
      return;
    }

    try {
      const resp = await fetch(`${API_URL}/reservas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cliente,
          fechaHora,
          personas,
          preferencia,
          mesaId: mesaSugerida.id,
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setMensaje(data.message || "Error al crear reserva");
        return;
      }

      setMensaje(`Reserva creada con id ${data.id}`);
      setReservas((prev) => [...prev, data]);
    } catch (e) {
      setMensaje("Error al crear reserva.");
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: 800, margin: "0 auto" }}>
      {/* Encabezado con nombre y carné */}
      <header style={{ marginBottom: "1.5rem", borderBottom: "1px solid #ccc", paddingBottom: "0.5rem" }}>
        <h1>Gestión de Reservas – Restaurante</h1>
        <p>
          <strong>Alumno:</strong> David Alvarado
          <br />
          <strong>Carné:</strong> 0900 14 12395
        </p>
      </header>

      <section>
        <h2>Nueva reserva</h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxWidth: 400 }}>
          <input
            type="text"
            placeholder="Nombre cliente"
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
          />

          <div>
            <label>Fecha: </label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
            />
          </div>

          <div>
            <label>Hora: </label>
            <input
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
            />
          </div>

          <div>
            <label>Cantidad de personas: </label>
            <input
              type="number"
              min="1"
              value={personas}
              onChange={(e) => setPersonas(parseInt(e.target.value || "0", 10))}
            />
          </div>

          <div>
            <label>Preferencia: </label>
            <select
              value={preferencia}
              onChange={(e) => setPreferencia(e.target.value)}
            >
              <option value="interior">Interior</option>
              <option value="terraza">Terraza</option>
            </select>
          </div>

          <button onClick={manejarSugerirMesa}>
            Sugerir mesa
          </button>

          <button onClick={manejarGuardarReserva} disabled={!mesaSugerida}>
            Guardar reserva
          </button>
        </div>

        {mensaje && (
          <p style={{ marginTop: "1rem" }}>
            {mensaje}
          </p>
        )}

        {mesaSugerida && (
          <div style={{ marginTop: "1rem" }}>
            <strong>Mesa sugerida:</strong> #{mesaSugerida.id} – {mesaSugerida.tipo} – capacidad {mesaSugerida.capacidad}
          </div>
        )}
      </section>

      <section style={{ marginTop: "2rem" }}>
        <h2>Reservas activas</h2>
        {reservas.length === 0 && <p>No hay reservas registradas.</p>}
        <ul>
          {reservas.map((r) => (
            <li key={r.id}>
              #{r.id} - {r.cliente} - Mesa {r.mesaId} -{" "}
              {new Date(r.fechaHora).toLocaleString()} ({r.personas} personas, {r.preferencia})
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default App;
