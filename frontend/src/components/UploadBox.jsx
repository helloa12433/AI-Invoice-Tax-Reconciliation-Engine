function UploadBox({ title, description, value, onChange }) {
  return (
    <div className="upload-box">
      <h2>{title}</h2>
      <p>{description}</p>

      <label className="file-label">
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) =>
            onChange({
              file: e.target.files[0] || null,
              text: ""
            })
          }
        />
        <span>↑ Upload PDF</span>
      </label>

      {value.file && (
        <div className="file-name">
          {value.file.name}
          <button
            type="button"
            onClick={() => onChange({ file: null, text: "" })}
          >
            Remove
          </button>
        </div>
      )}

      <div className="input-divider">OR PASTE TEXT</div>

      <textarea
        value={value.text}
        disabled={!!value.file}
        onChange={(e) =>
          onChange({ file: null, text: e.target.value })
        }
        placeholder="Paste document text here..."
        rows={9}
      />
    </div>
  );
}

export default UploadBox;