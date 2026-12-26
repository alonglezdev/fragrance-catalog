namespace FragranceCatalog.Application.Dashboard;

/// <summary>Exceptions that stop in the next days, in Mexico City time: how many, and the first to stop.</summary>
/// <param name="Count">Every exception that stops in the window.</param>
/// <param name="Examples">The first ones, soonest first.</param>
public sealed record EndingExceptionsDto(int Count, IReadOnlyList<EndingExceptionDto> Examples);
