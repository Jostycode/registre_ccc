import React, { useEffect, useState } from "react";
import axios from "axios";
import socket from "./socket.jsx";
import 'bootstrap/dist/css/bootstrap.min.css';

function Registre() {
    const [data, setData] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [editId, setEditId] = useState(null);

    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [type, setType] = useState("importation");
    const [besc, setBesc] = useState("");
    const [bl, setBl] = useState("");
    const [transitaire, setTransitaire] = useState("");
    const [telephone, setTelephone] = useState("");

    const loadData = async () => {
        try {
            const response = await axios.get("http://localhost:8000/api/registre");
            setData(response.data);
        } catch (error) {
            console.error("Erreur chargement des données", error);
        }
    };

    useEffect(() => {
        loadData();
        socket.on("registre_updated", loadData);
        return () => socket.off("registre_updated", loadData);
    }, []);

    const resetForm = () => {
        setEditId(null);
        setDate(new Date().toISOString().split("T")[0]);
        setType("importation");
        setBesc("");
        setBl("");
        setTransitaire("");
        setTelephone("");
    };

    const handleEdit = (record) => {
        setEditId(record.id);
        setDate(record.date);
        setType(record.type);
        setBesc(record.besc);
        setBl(record.bl);
        setTransitaire(record.transitaire);
        setTelephone(record.telephone);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Supprimer cet enregistrement ?")) {
            try {
                await axios.delete(`http://localhost:8000/api/registre/${id}`);
                loadData();
            } catch (error) {
                console.error("Erreur suppression", error);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = { date, type, besc, bl, transitaire, telephone };

        try {
            if (editId) {
                await axios.put(`http://localhost:8000/api/registre/${editId}`, formData);
            } else {
                await axios.post(`http://localhost:8000/api/registre/post`, formData);
            }

            resetForm();
            loadData();
        } catch (error) {
            console.error("Erreur soumission", error);
        }
    };

    // 🔍 Filtrage en fonction du terme de recherche
    const filteredData = data.filter((item) =>
        Object.values(item)
            .join(" ")
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container mt-5">
            <h2 className="mb-4 text-center">Gestion des Enregistrements</h2>

            <form onSubmit={handleSubmit} className="mb-4 border p-4 rounded shadow-sm bg-light">
                <h4>{editId ? "Modifier l'enregistrement" : "Nouvel enregistrement"}</h4>

                <div className="row">
                    <div className="col-md-4 mb-3">
                        <label className="form-label">Date</label>
                        <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} required />
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label">Type</label>
                        <select className="form-control" value={type} onChange={(e) => setType(e.target.value)} required>
                            <option value="importation">Importation</option>
                            <option value="exportation">Exportation</option>
                        </select>
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label">N° BESC</label>
                        <input type="text" className="form-control" value={besc} onChange={(e) => setBesc(e.target.value)} required />
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label">N° B/L</label>
                        <input type="text" className="form-control" value={bl} onChange={(e) => setBl(e.target.value)} required />
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label">Transitaire</label>
                        <input type="text" className="form-control" value={transitaire} onChange={(e) => setTransitaire(e.target.value)} required />
                    </div>
                    <div className="col-md-4 mb-3">
                        <label className="form-label">Téléphone</label>
                        <input type="text" className="form-control" value={telephone} onChange={(e) => setTelephone(e.target.value)} required />
                    </div>
                </div>

                <button className="btn btn-primary me-2" type="submit">
                    {editId ? "Modifier" : "Enregistrer"}
                </button>
                {editId && (
                    <button className="btn btn-secondary" type="button" onClick={resetForm}>
                        Annuler
                    </button>
                )}
            </form>

            {/* 🔍 Barre de recherche */}
            <div className="mb-3">
                <input
                    type="text"
                    className="form-control"
                    placeholder="Rechercher (N° BESC, B/L, type, transitaire, téléphone...)"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <table className="table table-bordered table-hover shadow-sm">
                <thead className="table-dark">
                    <tr>
                        <th>Date</th>
                        <th>Type</th>
                        <th>N° BESC</th>
                        <th>N° B/L</th>
                        <th>Transitaire</th>
                        <th>Téléphone</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredData.map((item) => (
                        <tr key={item.id}>
                            <td>{item.date}</td>
                            <td>{item.type}</td>
                            <td>{item.besc}</td>
                            <td>{item.bl}</td>
                            <td>{item.transitaire}</td>
                            <td>{item.telephone}</td>
                            <td>
                                <button onClick={() => handleEdit(item)} className="btn btn-sm btn-warning me-2">
                                    Modifier
                                </button>
                                <button onClick={() => handleDelete(item.id)} className="btn btn-sm btn-danger">
                                    Supprimer
                                </button>
                            </td>
                        </tr>
                    ))}
                    {filteredData.length === 0 && (
                        <tr>
                            <td colSpan="7" className="text-center text-muted">Aucun résultat trouvé.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default Registre;
