import { useState, useEffect, ChangeEvent } from 'react';
import { storage } from '../../../store/Firebase';
import {
  ref,
  uploadBytes,
  listAll,
  getDownloadURL,
  deleteObject,
  StorageReference,
} from 'firebase/storage';

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    alert(text + ' copiado para o clipboard');
  } catch (err) {
    console.error('Failed to copy text: ', err);
    // Fallback for older browsers can be implemented here
  }
}

const GaleriaFotos = ({ uploadBox }) => {
  const [imageUpload, setImageUpload] = useState(null);
  const [imageList, setImageList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [thumbs, setThumbs] = useState(false);

  const imagesListRef = ref(storage, 'pizzas/');

  // Função para listar imagens (Fetch)
  const fetchImages = async () => {
    try {
      const response = await listAll(imagesListRef);
      const items = await Promise.all(
        response.items.map(async (item) => {
          const url = await getDownloadURL(item);
          return { url, fileRef: item };
        }),
      );
      setImageList(items);
    } catch (error) {
      console.error('Erro ao carregar imagens:', error);
    }
  };

  const handleThumb = () => {
    setThumbs((old) => !old);
  };

  useEffect(() => {
    fetchImages();
  }, [thumbs]);

  // Handler para seleção de ficheiro
  const handleFileChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setImageUpload(event.target.files[0]);
    }
  };

  // Função de Upload
  const uploadFile = async () => {
    if (!imageUpload) return;
    const imageFilename = (thumbs ? 'thumb-' : '') + imageUpload.name;

    setLoading(true);
    const imageRef = ref(storage, `pizzas/${imageFilename}`);

    try {
      const snapshot = await uploadBytes(imageRef, imageUpload);
      const url = await getDownloadURL(snapshot.ref);

      setImageList((prev) => [...prev, { url, fileRef: snapshot.ref }]);
      alert('Upload concluído!');
    } catch (error) {
      console.error('Erro no upload:', error);
    } finally {
      setLoading(false);
      setImageUpload(null); // Limpa o input
    }
  };

  // Função de Delete
  const deleteImage = async (fileRef) => {
    try {
      await deleteObject(fileRef);
      setImageList((prev) => prev.filter((img) => img.fileRef !== fileRef));
      alert('Imagem removida!');
    } catch (error) {
      alert('Erro ao apagar ficheiro.');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      {uploadBox && (
        <div className='flex flex-row justify-between align-center mb-10'>
          <div className='w-[50%] dark:text-white'>
            <input type='file' onChange={handleFileChange} />
            <span className='mr-4'>
              <input
                id='thumb'
                value='thumb'
                type='checkbox'
                onClick={handleThumb}
              />
              <label htmlFor='thumb' className='dark:text-white ml-2'>Este arquivo é uma thumb</label>
            </span>
            <button
              onClick={uploadFile}
              disabled={!imageUpload || loading}
              className='retro-button dark:text-white dark:bg-green-950'
            >
              {loading ? 'Enviando...' : 'Enviar'}
            </button>
          </div>
          <div className='flex justify-evenly w-[40%]'>
            <button
              className={`retro-button ${thumbs ? 'bg-green-800 text-white border-r-2' : ''} dark:text-white dark:bg-green-950`}
              onClick={handleThumb}
            >
              Somente Thumbs
            </button>
          </div>
        </div>
      )}

      <div className='flex flex-row flex-wrap gap-6'>
        {imageList
          .filter((all) => (thumbs ? all.fileRef.name.includes('thumb') : true))
          .map((img, index) => (
            <div
              key={index}
              className='flex flex-col justify-center text-center'
            >
              <img
                src={img.url}
                alt='Uploaded'
                style={{
                  width: '200px',
                  height: '150px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  marginBottom: '8px',
                }}
                onClick={() => copyToClipboard(img.fileRef.name)}
              />
              <span className='text-xs dark:text-[#F9F5E9]'>{img.fileRef.name}</span>
              {uploadBox && (
                <button
                  onClick={() => deleteImage(img.fileRef)}
                  style={{
                    color: 'white',
                    backgroundColor: '#ff4d4d',
                    border: 'none',
                    padding: '3px 5px',
                    cursor: 'pointer',
                    marginTop: '5px',
                  }}
                >
                  Apagar
                </button>
              )}
            </div>
          ))}
      </div>
    </div>
  );
};

export default GaleriaFotos;
