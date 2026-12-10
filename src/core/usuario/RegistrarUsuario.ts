import ProvedorCriptografia from "./ProvedorCriptografia";
import ColecaoUsuario from "./ColecaoUsuario";
import Usuario from "./Usuario";
import Id from "../shared/Id";
import CasoDeUso from "../shared/CasoDeUso";

export type Entrada = {nome: string, email: string, senha: string};

export default class RegistrarUsuario implements CasoDeUso<Entrada, Usuario> {
    constructor(
        private colecao: ColecaoUsuario,
        private provedorCriptografia: ProvedorCriptografia
    ) {}

    async executar(dto: Entrada): Promise<Usuario> {

        const senhaCripto = this.provedorCriptografia.criptografar(dto.senha);

        const usuarioJaExiste = await this.colecao.buscarPorEmail(dto.email);

        if(usuarioJaExiste) {
            throw new Error('Usuário já existe');
        }

        const usuario: Usuario = {
            id: Id.gerar(),
            nome: dto.nome,
            email: dto.email,
            senha: senhaCripto
        }

        await this.colecao.inserir(usuario);
        return usuario;
    }
}