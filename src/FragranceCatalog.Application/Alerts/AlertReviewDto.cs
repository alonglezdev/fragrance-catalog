namespace FragranceCatalog.Application.Alerts;

/// <summary>Who reviewed an alert and when, shown among the reviewed alerts ("Revisada por Nelly, 17 dic").</summary>
/// <param name="ReviewedBy">Name of the administrator.</param>
/// <param name="ReviewedAt">When she reviewed it.</param>
public sealed record AlertReviewDto(string ReviewedBy, DateTimeOffset ReviewedAt);
