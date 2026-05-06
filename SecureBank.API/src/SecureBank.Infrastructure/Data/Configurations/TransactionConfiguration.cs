using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SecureBank.Domain.Entities;

namespace SecureBank.Infrastructure.Data.Configurations
{
    public class TransactionConfiguration : IEntityTypeConfiguration<Transaction>
    {
        public void Configure(EntityTypeBuilder<Transaction> builder)
        {
            builder.HasKey(x => x.Id);
            builder.Property(x => x.TransactionReference).HasMaxLength(50).IsRequired();
            builder.HasIndex(x => x.TransactionReference).IsUnique();

            builder.Property(x => x.Amount).HasColumnType("decimal(18,2)");
            builder.Property(x => x.BalanceAfter).HasColumnType("decimal(18,2)");
            builder.Property(x => x.Description).HasMaxLength(500);

            builder.HasIndex(x => x.CreatedAt);
        }
    }
}
