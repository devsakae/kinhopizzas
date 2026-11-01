import { ImInstagram, ImWhatsapp, ImSpotify, ImGoogle } from 'react-icons/im';
import { IconContext } from 'react-icons';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className='flex flex-col gap-4 md:flex-row md:gap-0 items-center justify-between text-sm w-full bg-[#47573D] text-white min-h-fit py-6 px-8'>
      <div className="flex flex-col md:text-xs tracking-wide w-full text-xs items-center md:items-start">
        <span className="font-semibold text-base mb-2">Kinho Pizzas</span>
        <span>Rua Manoel Antunes Corrêa, 2171</span>
        <span>Bairro Oficinas, Tubarão - SC</span>
        <span>CEP 88.702-280</span>
        <Link to="/map">Veja no mapa</Link>
      </div>
      <div className='flex flex-row gap-6 w-full items-center justify-center'>
        <IconContext.Provider value={{ size: '45px', className: 'social-icons' }}>
          <a href="https://www.google.com/search?q=Kinho%20Pizzas#rlimm=6600427550560200138" target="_blank"><ImGoogle /></a>
          <a href="https://www.instagram.com/kinho.pizza/" target='_blank'><ImInstagram /></a>
          <a href="http://wa.me/+5548996205153" target="_blank"><ImWhatsapp /></a>
          <a href="https://open.spotify.com/playlist/1MQB3oFvE9a4rYKezIy5L7?si=692866513ccc4ae7" target="_blank"><ImSpotify /></a>
        </IconContext.Provider>
      </div>
      <div className="flex flex-col w-full items-center md:items-end text-xs">
        <span>Termos de uso</span>
        <a href="/politica">Política de privacidade</a>
        <span className="mt-3 text-xs"><a href="http://www.devsakae.com.br">Desenvolvido por devsakae</a></span>
      </div>
    </footer>
  )
}

export default Footer