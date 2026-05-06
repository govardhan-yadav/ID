using FluentValidation;
using SecureBank.Application.DTOs.Transfer;

namespace SecureBank.Application.Validators
{
    public class TransferRequestValidator : AbstractValidator<TransferRequest>
    {
        public TransferRequestValidator()
        {
            RuleFor(x => x.FromAccountId).NotEmpty();
            RuleFor(x => x.ToAccountId).NotEmpty();
            RuleFor(x => x.Amount).GreaterThan(0).WithMessage("Transfer amount must be greater than zero.");
            RuleFor(x => x.Description).MaximumLength(200);
        }
    }
}
