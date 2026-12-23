export function validate(validatorFn) {
    return (req, res, next) => {
        const errors = validatorFn(req.body, req);
        if (Array.isArray(errors) && errors.length > 0) {
            return res.status(400).json({
                message: errors[0],
                errors
            });
        }
        return next();
    };
}
