import ColecaoTransacao from "../../../core/transacao/ColecaoTransacao";
import Transacao from "../../../core/transacao/Transacao";
import Conexao from "./Conexao";

export default class ColecaoTransacaoDB implements ColecaoTransacao {
    adicionar(transacao: Transacao): Promise<void> {
        return Conexao.table('transacoes').insert(this._praTabela(transacao));
    }
    async atualizar(transacao: Transacao): Promise<void> {
        const alteradas = await Conexao.table('transacoes')
            .where({ id: transacao.id, usuario_id: transacao.idUsuario })
            .update(this._praTabela(transacao));

        if (!alteradas) {
            throw new Error('Transação não encontrada');
        }
    }
    async buscarPorId(idUsuario: string, id: string): Promise<Transacao | null> {
        const transacoes = await Conexao.table('transacoes')
        .where({ id, usuario_id: idUsuario })

        if(transacoes.length === 0) return null;

        return this._daTabela(transacoes[0]);
    }
    async buscarPorMes(idUsuario: string, mes: number, ano: number): Promise<Transacao[]> {
        const transacao = await Conexao.table('transacoes')
        .where({ usuario_id: idUsuario })
        .whereRaw("extract(year from vencimento) = ?", [ano])
        .whereRaw("extract(month from vencimento) = ?", [mes])

        return transacao.map(this._daTabela);
    }

    private _praTabela(transacao: Transacao): any {
        return {
            id: transacao.id,
            descricao: transacao.descricao,
            valor: transacao.valor,
            vencimento: transacao.vencimento,
            usuario_id: transacao.idUsuario,
        };
    }

    private _daTabela(transacao: any): Transacao {
        return {
            id: transacao.id,
            descricao: transacao.descricao,
            valor: Number(transacao.valor),
            vencimento: new Date(transacao.vencimento),
            idUsuario: transacao.usuario_id,
        };
    }

}