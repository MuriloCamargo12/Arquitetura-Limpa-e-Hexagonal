import ProvedorToken from "../../core/shared/ProvedorToken";
import jwt from 'jsonwebtoken';

export default class JwtAdapter implements ProvedorToken {

    constructor(private readonly secret: string) {}

    gerar(payload: string | object): string {
        return jwt.sign(payload, this.secret, { expiresIn: '1h' });
    }

    validar(token: string): string | object {
        return jwt.verify(token, this.secret);
    }
}