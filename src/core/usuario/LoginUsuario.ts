import ProvedorCriptografia from "./ProvedorCriptografia";
import ColecaoUsuario from "./ColecaoUsuario";
import Usuario from "./Usuario";
import CasoDeUso from "../shared/CasoDeUso";
import ProvedorToken from "../shared/ProvedorToken";

export type Entrada = { email: string, senha: string };
export type Saida = { usuario: Usuario, token: string };

export default class LoginUsuario implements CasoDeUso<Entrada, Saida> {
    constructor(
        private colecao: ColecaoUsuario,
        private provedorCriptografia: ProvedorCriptografia,
        private provedorToken: ProvedorToken
    ) {}

    async executar(dto: Entrada): Promise<Saida> {

        const usuarioJaExiste = await this.colecao.buscarPorEmail(dto.email);

        if(!usuarioJaExiste) {
            throw new Error('Usuário não encontrado')
        }
        
        const mesmaSenha = this.provedorCriptografia.comparar(dto.senha, usuarioJaExiste.senha!);
        
        if(!mesmaSenha) {
            throw new Error('Usuário ou senha inválidos')
        }

        return {usuario: {...usuarioJaExiste, senha: undefined} as unknown as Usuario, 
        token: this.provedorToken.gerar(
            {id: usuarioJaExiste.id, email: usuarioJaExiste.email }
        )};
    }
}