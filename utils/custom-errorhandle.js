module.exports = class CustomErrorHandle extends Error {
    constructor (status, message, errors) {
        super(message); // Vergul o'rniga nuqtalik vergul qo'yildi
        this.status = status;
        this.errors = errors;
    }

    // TO'G'RILANDI: UnAuhtorized -> UnAuthorized
    static UnAuthorized(message, errors = []){
        return new CustomErrorHandle(401, message, errors)
    }

    static BadRequest(message, errors = []){
        return new CustomErrorHandle(400, message, errors)
    }

    static NotFound(message, errors = []){
        return new CustomErrorHandle(404, message, errors)
    }

    static Forbidden(message, errors = []){
        return new CustomErrorHandle(403, message, errors)
    }
}