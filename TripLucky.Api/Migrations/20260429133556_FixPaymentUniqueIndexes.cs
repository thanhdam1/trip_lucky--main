using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TripLucky.Api.Migrations
{
    /// <inheritdoc />
    public partial class FixPaymentUniqueIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Payments_TransferContent",
                table: "Payments");

            migrationBuilder.AddColumn<long>(
                name: "OrderCode",
                table: "Bookings",
                type: "bigint",
                nullable: false,
                defaultValue: 0L);

            migrationBuilder.CreateIndex(
                name: "IX_Payments_ProviderTransactionId",
                table: "Payments",
                column: "ProviderTransactionId",
                unique: true,
                filter: "[ProviderTransactionId] IS NOT NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Payments_ProviderTransactionId",
                table: "Payments");

            migrationBuilder.DropColumn(
                name: "OrderCode",
                table: "Bookings");

            migrationBuilder.CreateIndex(
                name: "IX_Payments_TransferContent",
                table: "Payments",
                column: "TransferContent",
                unique: true);
        }
    }
}
