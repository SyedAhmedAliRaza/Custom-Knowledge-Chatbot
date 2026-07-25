import pandas as pd
from io import BytesIO
from langchain_core.documents import Document


def load_excel(file) -> list[Document]:
    documents = []
    filename = file.name

    try:
        excel_data = pd.read_excel(BytesIO(file.read()), sheet_name=None, engine="openpyxl")

        for sheet_name, df in excel_data.items():
            df = df.dropna(how="all")

            for row_idx, row in df.iterrows():
                row_parts = []
                for col_name, value in row.items():
                    if pd.notna(value):
                        row_parts.append(f"{col_name}: {value}")

                if row_parts:
                    content = "\n".join(row_parts)
                    doc = Document(
                        page_content=content,
                        metadata={
                            "source": filename,
                            "sheet": sheet_name,
                            "row": int(row_idx),
                            "type": "excel",
                        },
                    )
                    documents.append(doc)

    except Exception as e:
        raise ValueError(f"Error processing Excel file '{filename}': {str(e)}")

    return documents


def load_csv(file) -> list[Document]:
    documents = []
    filename = file.name

    try:
        try:
            df = pd.read_csv(BytesIO(file.read()))
        except UnicodeDecodeError:
            file.seek(0)
            df = pd.read_csv(BytesIO(file.read()), encoding="latin-1")

        df = df.dropna(how="all")

        for row_idx, row in df.iterrows():
            row_parts = []
            for col_name, value in row.items():
                if pd.notna(value):
                    row_parts.append(f"{col_name}: {value}")

            if row_parts:
                content = "\n".join(row_parts)
                doc = Document(
                    page_content=content,
                    metadata={
                        "source": filename,
                        "row": int(row_idx),
                        "type": "csv",
                    },
                )
                documents.append(doc)

    except Exception as e:
        raise ValueError(f"Error processing CSV file '{filename}': {str(e)}")

    return documents


def load_text(file) -> list[Document]:
    filename = file.name

    try:
        content = file.read().decode("utf-8")
    except UnicodeDecodeError:
        file.seek(0)
        content = file.read().decode("latin-1")

    if not content.strip():
        return []

    doc = Document(
        page_content=content,
        metadata={
            "source": filename,
            "type": "text",
        },
    )
    return [doc]


def load_pdf(file) -> list[Document]:
    filename = file.name
    try:
        from pypdf import PdfReader
        reader = PdfReader(BytesIO(file.read()))
        text_parts = []
        for page in reader.pages:
            text = page.extract_text()
            if text and text.strip():
                text_parts.append(text)
        
        content = "\n\n".join(text_parts)
        if not content.strip():
            return []

        doc = Document(
            page_content=content,
            metadata={
                "source": filename,
                "type": "pdf",
            },
        )
        return [doc]
    except Exception as e:
        raise ValueError(f"Error processing PDF file '{filename}': {str(e)}")


def load_docx(file) -> list[Document]:
    filename = file.name
    try:
        from docx import Document as DocxDocument
        docx_file = DocxDocument(BytesIO(file.read()))
        text_parts = []
        for paragraph in docx_file.paragraphs:
            if paragraph.text and paragraph.text.strip():
                text_parts.append(paragraph.text)
        
        content = "\n\n".join(text_parts)
        if not content.strip():
            return []

        doc = Document(
            page_content=content,
            metadata={
                "source": filename,
                "type": "docx",
            },
        )
        return [doc]
    except Exception as e:
        raise ValueError(f"Error processing Word file '{filename}': {str(e)}")


def process_uploaded_files(files) -> list[Document]:
    all_documents = []
    supported_excel = {".xlsx", ".xls"}
    supported_csv = {".csv"}
    supported_text = {".txt", ".md"}
    supported_pdf = {".pdf"}
    supported_docx = {".docx"}

    for file in files:
        file.seek(0)

        filename = file.name.lower()

        if any(filename.endswith(ext) for ext in supported_excel):
            docs = load_excel(file)
            all_documents.extend(docs)

        elif any(filename.endswith(ext) for ext in supported_csv):
            docs = load_csv(file)
            all_documents.extend(docs)

        elif any(filename.endswith(ext) for ext in supported_text):
            docs = load_text(file)
            all_documents.extend(docs)

        elif any(filename.endswith(ext) for ext in supported_pdf):
            docs = load_pdf(file)
            all_documents.extend(docs)

        elif any(filename.endswith(ext) for ext in supported_docx):
            docs = load_docx(file)
            all_documents.extend(docs)

        else:
            raise ValueError(
                f"Unsupported file type: {file.name}. "
                f"Supported formats: {supported_excel | supported_csv | supported_text | supported_pdf | supported_docx}"
            )

    return all_documents
