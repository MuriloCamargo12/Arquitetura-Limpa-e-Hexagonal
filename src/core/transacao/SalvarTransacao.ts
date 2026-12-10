import CasoDeUso from "../shared/CasoDeUso";
import ColecaoTransacao from "./ColecaoTransacao";
import Transacao from "./Transacao";
import Id from "../shared/Id";
import Usuario from "../usuario/Usuario";

export type Entrada = { transacao: Transacao, id: string, idUsuario: Usuario }

export default class SalvarTransacao implements CasoDeUso <Entrada, Transacao> {

    constructor(
        private colecao: ColecaoTransacao
    ) {}

    async executar(dto: Entrada): Promise<Transacao> {
        if(dto.transacao.idUsuario !== dto.idUsuario.id) {
            throw new Error('Usuario não autorizado');
        } 
        const transacao = {
            ...dto.transacao,
            id: dto.id ?? Id.gerar(),
            idUsuario: dto.idUsuario.id,
        }
        dto.id 
        ? await this.colecao.atualizar(transacao)
        : await this.colecao.adicionar(transacao)

        return transacao;
    }
}