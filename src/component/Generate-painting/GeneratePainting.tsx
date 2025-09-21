import { useState, useEffect } from "react";

const GeneratePainting = () => {
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);


  useEffect(() => {
    const stored = localStorage.getItem("generatedImages");
    if (stored) {
      try {
        setImages(JSON.parse(stored));
      } catch (err) {
        console.error("Failed to parse saved images:", err);
      }
    }
  }, []);

  const convertToBase64 = async (response: Response): Promise<string> => {
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch("https://clipdrop-api.co/text-to-image/v1", {
        method: "POST",
        headers: {
          "x-api-key":
            "5696d06571530e4cecef9c6f39a5a31d9b4271dbdcf598fc9aac09476f866d60210f2d3b9d5ca01b37e842a4fd479504",
        },
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to generate image");


      const base64 = await convertToBase64(response);

      const updatedImages = [...images, base64];
      setImages(updatedImages);
      localStorage.setItem("generatedImages", JSON.stringify(updatedImages));
    } catch (err) {
      console.error("Error generating image:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "40px", padding: "0 10px" }}>
      <form onSubmit={handleSubmit}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            justifyContent: "center",
            marginBottom: "20px",
          }}
        >
          <input
            type="text"
            name="prompt"
            placeholder="Write a prompt to generate a painting"
            style={{
              flex: "1 1 250px",
              padding: "8px",
              borderRadius: "5px",
              border: "1px solid #ccc",
              minWidth: "200px",
            }}
            required
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "8px 16px",
              backgroundColor: loading ? "#6c757d" : "#007bff",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: loading ? "not-allowed" : "pointer",
              flex: "0 0 auto",
            }}
          >
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>
      </form>

      {loading && <p>⏳ Generating your painting, please wait...</p>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "20px",
          marginTop: "20px",
        }}
      >
        {images.map((imgSrc, index) => (
          <div
            key={index}
            style={{
              border: "1px solid #ddd",
              padding: "10px",
              borderRadius: "10px",
              textAlign: "center",
              boxShadow: "0px 2px 6px rgba(0,0,0,0.1)",
            }}
          >
            <img
              src={imgSrc}
              alt={`Generated painting ${index + 1}`}
              style={{
                width: "100%",
                borderRadius: "8px",
                objectFit: "cover",
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default GeneratePainting;
