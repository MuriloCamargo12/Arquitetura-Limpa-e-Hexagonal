import RegistrarUsuario from "../../src/core/usuario/RegistrarUsuario";
import { afterAll, expect, test } from "@jest/globals";
import { UsuarioEmMemoria } from "../fake/UsuarioEmMemoria";
import InverterSenha from "../../src/adaptadores/auth/InverterSenha";
import SenhaComEspaco from "../../src/adaptadores/auth/SenhaComEspaco";
import CriptoReal from "../../src/adaptadores/auth/CriptoReal";
import ColecaoUsuarioDB from "../../src/adaptadores/db/knex/ColecaoUsuarioDB";
import Conexao from "../../src/adaptadores/db/knex/Conexao";
import usuarios from "../data/usuarios";

afterAll(async () => {
    await Conexao.destroy();
});

test('Deve registrar um usuário Invertendo a senha', async () => {
    const colecao = new UsuarioEmMemoria();
    const provedorCriptografia = new InverterSenha();
    const casoDeUso = new RegistrarUsuario(colecao, provedorCriptografia);
    const usuario = await casoDeUso.executar({
        nome: usuarios.completo.nome,
        email: usuarios.completo.email,
        senha: usuarios.completo.senha!,
    });

    expect(usuario).toHaveProperty('id');
    expect(usuario.nome).toBe('João Da Silva');
    expect(usuario.senha).toBe('654321');
});

test('Deve registrar um usuário com senha com espaços', async () => {
    const colecao = new UsuarioEmMemoria();
    const provedorCriptografia = new SenhaComEspaco();
    const casoDeUso = new RegistrarUsuario(colecao, provedorCriptografia);

    const usuario = await casoDeUso.executar({
        nome: usuarios.completo.nome,
        email: usuarios.completo.email,
        senha: usuarios.completo.senha!,
    });

    expect(usuario).toHaveProperty('id');
    expect(usuario.nome).toBe('João Da Silva');
    expect(usuario.senha).toBe('1 2 3 4 5 6');
});

test('Deve registrar um usuário com senha criptografada real', async () => {
    const colecao = new UsuarioEmMemoria();
    const provedorCriptografia = new CriptoReal();
    const casoDeUso = new RegistrarUsuario(colecao, provedorCriptografia);

    const usuario = await casoDeUso.executar({
        nome: usuarios.completo.nome,
        email: usuarios.completo.email,
        senha: usuarios.completo.senha!,
    });

    expect(usuario).toHaveProperty('id');
    expect(usuario.nome).toBe('João Da Silva');
    expect(provedorCriptografia.comparar("123456", usuario.senha!)).toBeTruthy();
});


test.skip('Deve registrar um usuário no banco de dados real', async () => {
    const colecao = new ColecaoUsuarioDB();
    const provedorCriptografia = new CriptoReal();
    const casoDeUso = new RegistrarUsuario(colecao, provedorCriptografia);

    const usuario = await casoDeUso.executar({
        nome: usuarios.completo.nome,
        email: usuarios.completo.email,
        senha: usuarios.completo.senha!,
    });

    expect(usuario).toHaveProperty('id');
    expect(usuario.nome).toBe('João Da Silva');
    expect(provedorCriptografia.comparar("123456", usuario.senha!)).toBeTruthy();
});


test('Deve lançar erro ao cadastrar um usuário com email já existente', async () => {
    const colecao = new UsuarioEmMemoria();
    const provedorCriptografia = new CriptoReal();
    const casoDeUso = new RegistrarUsuario(colecao, provedorCriptografia);

    const nome = usuarios.completo.nome;
    const email = usuarios.completo.email;
    const senha = usuarios.completo.senha;

    await casoDeUso.executar({nome, email, senha!});

    await expect(casoDeUso.executar({nome, email, senha!})).rejects.toThrow('Usuário já existe');
});