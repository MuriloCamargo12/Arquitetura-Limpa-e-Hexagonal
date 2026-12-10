import axios from 'axios';
import Usuario from '../../src/core/usuario/Usuario';

const baseUrl = process.env.API_URL;

const usuario: Partial<Usuario> = {
    nome: 'Maria da Silva',
    email: 'maria2@example.com',
    senha: '123456'
};
test("Deve registrar um novo usuário, se não existir", async () => {

    try {
        const resp = await axios.post(`${baseUrl}/registrar`, usuario);
    
        expect(resp.status).toBe(201);
    } catch (error: any) {
        expect(error.response.status).toBe(400);
        expect(error.response.data.message).toBe('Erro ao registrar usuário');
    }

});

test("Deve logar com email e senha corretos", async () => {
    const usuario: Partial<Usuario> = {
        email: 'maria2@example.com',
        senha: '123456'
    };

        const resp = await axios.post(`${baseUrl}/login`, {email: usuario.email, senha: usuario.senha});
    
        expect(resp.status).toBe(200);
        expect(resp.data.usuario.nome).toBe('Maria da Silva');
        expect(resp.data.usuario.email).toBe(usuario.email);
        console.log(resp.data.token);
        expect(resp.data).toHaveProperty('token');

});