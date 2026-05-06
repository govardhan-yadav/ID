using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SecureBank.Domain.Entities;

namespace SecureBank.Infrastructure.Data.Configurations
{
    public class BankAccountConfiguration : IEntityTypeConfiguration<BankAccount>
    {
        public void Configure(EntityTypeBuilder<BankAccount> builder)
        {
            builder.HasKey(x => x.Id);
            builder.Property(x => x.AccountNumber).HasMaxLength(10).IsRequired();
            builder.HasIndex(x => x.AccountNumber).IsUnique();

            builder.Property(x => x.Balance).HasColumnType("decimal(18,2)");
            builder.Property(x => x.MinimumBalance).HasColumnType("decimal(18,2)");

            builder.HasMany(x => x.Transactions)
                .WithOne(x => x.Account)
                .HasForeignKey(x => x.AccountId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
