from enum import Enum


class Format(Enum):
    MARKDOWN = "markdown"
    PLAIN = "plain"


SUPPORTED_FORMATS = {
    Format.MARKDOWN.value: [
        "\n#{1,6} ",
        "```\n",
        "\n\\*\\*\\*+\n",
        "\n---+\n",
        "\n___+\n",
        "\n\n",
        "\n",
        " ",
        "",
    ],
    Format.PLAIN.value: [
        "\n\n",
        "\n",
        ". ",
        " ",
        "",
    ],
}


def get_separators(format: str):
    """
    Retrieve the list of separators for a given format.

    Args:
        format (str): The format for which to retrieve separators.

    Returns:
        list[str]: A list of separators for the specified format.

    Raises:
        KeyError: If the format is not supported.
    """
    separators = SUPPORTED_FORMATS.get(format)

    # validate input
    if separators is None:
        raise KeyError(format + " is a not supported format")

    return separators
