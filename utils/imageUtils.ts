export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove "data:image/...;base64," prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const urlToBase64 = async (url: string): Promise<{ data: string; mimeType: string }> => {
    const processResponse = async (response: Response) => {
        if (!response.ok) {
            throw new Error(`Failed to fetch image. Status: ${response.status}`);
        }
        const blob = await response.blob();
        return new Promise<{ data: string; mimeType: string }>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                resolve({ data: result.split(',')[1], mimeType: blob.type });
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    };

    try {
        const response = await fetch(url);
        return await processResponse(response);
    } catch(e) {
        console.error("Error converting URL to Base64 directly, trying proxy:", e);
        try {
            const proxyUrl = `https://cors-anywhere.herokuapp.com/${url}`;
            const proxyResponse = await fetch(proxyUrl);
            return await processResponse(proxyResponse);
        } catch(proxyError) {
             console.error("Error converting URL to Base64 via proxy:", proxyError);
             throw proxyError;
        }
    }
};

export const urlToFile = async (url: string): Promise<File> => {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch image from ${url}. Status: ${response.status}`);
        }
        const blob = await response.blob();
        const filename = url.split('/').pop()?.split('?')[0] || 'image.jpg';
        return new File([blob], filename, { type: blob.type });
    } catch(e) {
        console.error("Error converting URL to File:", e);
        // Fallback for CORS issues using a proxy
        try {
            const proxyUrl = `https://cors-anywhere.herokuapp.com/${url}`;
            const proxyResponse = await fetch(proxyUrl);
            if (!proxyResponse.ok) {
                throw new Error(`Failed to fetch image from proxy ${proxyUrl}. Status: ${proxyResponse.status}`);
            }
            const blob = await proxyResponse.blob();
            const filename = url.split('/').pop()?.split('?')[0] || 'image.jpg';
            return new File([blob], filename, { type: blob.type });
        } catch(proxyError) {
             console.error("Error converting URL to File via proxy:", proxyError);
             throw proxyError;
        }
    }
};