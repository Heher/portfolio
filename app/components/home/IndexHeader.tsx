import { m } from 'motion/react';

import Socials from './Socials';

const HEADER_SIZES = '(min-width: 1024px) 770px, (min-width: 640px) 580px, 100vw';

export default function IndexHeader() {
  return (
    <div className="relative overflow-hidden bg-linear-180 from-header-top to-header-bottom">
      <div className="
        relative mx-auto max-w-275 overflow-hidden
        sm:overflow-visible
      "
      >
        <m.div
          className="absolute -bottom-20 left-0 z-1 h-[90%] w-full rounded-2xl bg-linear-to-t from-better-white/40 via-better-white to-better-white/40 blur-3xl"
          initial={{ x: '-100%', opacity: 0 }}
          animate={{ x: '100%', opacity: [0, 1, 0] }}
          transition={{ duration: 20, repeat: Infinity, repeatType: 'loop', ease: 'linear' }}
        />
        <div className="
          relative flex flex-col-reverse pt-8
          sm:flex-row sm:rounded-bl-3xl sm:pt-14
          sm:max-lg:justify-center
          lg:pt-45
        "
        >
          {/* <div className="
            -mt-3 max-w-192.5 self-end
            sm:mt-0
            sm:max-lg:max-w-3/4
          "
          > */}
          <div className="
            -mt-3 w-full max-w-192.5 self-end
            sm:mt-0
            sm:max-lg:max-w-145
          "
          >
            {/* Shown at most 770px wide (580px from sm to lg), so smaller screens get a smaller file. */}
            <picture className="contents">
              <source
                type="image/avif"
                srcSet="/images/header-800.avif 800w, /images/header-1200.avif 1200w, /images/header-1540.avif 1540w"
                sizes={HEADER_SIZES}
              />
              <img
                src="/images/header.webp"
                srcSet="/images/header-800.webp 800w, /images/header-1200.webp 1200w, /images/header.webp 1540w"
                sizes={HEADER_SIZES}
                alt=""
                width={1540}
                height={748}
                fetchPriority="high"
                className="
                  relative z-0 -ml-5 w-full
                  sm:max-lg:-ml-10
                  lg:ml-0
                "
              />
            </picture>
          </div>
          <div className="
            relative z-3 mb-1 flex justify-center
            sm:mb-5 sm:flex-col sm:justify-start sm:pr-0
            sm:max-lg:pr-10
            lg:mb-0 lg:ml-15
          "
          >
            <div className="
              flex flex-col items-center
              sm:items-start
            "
            >
              <h1 className="
                flex flex-col gap-1 text-[34px] leading-none text-name uppercase
                sm:max-lg:text-[26px]
                lg:text-4xl
              "
              >
                <span className="
                  -mb-0.75 ml-0.5 leading-none
                  sm:ml-0
                "
                >
                  John
                </span>
                <span className="
                  text-[47px] leading-none font-bold
                  sm:max-lg:text-[36px]
                  lg:text-[49px]
                "
                >
                  Heher
                </span>
              </h1>
              <h2 className="
                mt-3 mb-8 text-base font-semibold tracking-[0.12em] text-subtitle uppercase
                sm:mb-6 sm:tracking-[0.16em]
                sm:max-lg:text-[14px] sm:max-lg:tracking-[0.03em]
                lg:mt-4 lg:text-base
              "
              >
                Web Developer
              </h2>
            </div>
            <div className="
              hidden
              sm:block
            "
            >
              <Socials />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
