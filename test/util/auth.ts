import usuarios from "../data/usuarios";
import axios from "axios";

const baseUrl = process.env.API_URL;

export async function getAutorization() {
    const resp = await axios.post(`${baseUrl}/login`, usuarios.completo)
    return {
        usuario: resp.data.usuario,
        headers: {
            Authorization: `Bearer ${resp.data.token}`
        }
    }
}

export async function getAutorizationHeader() {
    const { headers } = await getAutorization()
    return { headers }
}