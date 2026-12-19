import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router';

import type { BoardProgram, MatrixStatus as MatrixStatusType } from '@/types/board';

import MatrixStatus from '@/app/components/board/MatrixStatus';
import PagesNav from '@/app/components/board/PagesNav';
import HeaderTech from '@/app/components/shared/HeaderTech';
// import useMeasure from 'react-use-measure';

function isMatrixStatus(value: unknown): value is MatrixStatusType {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const status = value as Partial<MatrixStatusType>;
  const program = status.program;

  return (
    typeof status.shown === 'boolean'
    && typeof status.brightness === 'number'
    && typeof program === 'object'
    && program !== null
    && typeof program.type === 'string'
    && ['none', 'clock', 'message', 'flights', 'spotify'].includes(program.type as BoardProgram)
    && (program.message === undefined || typeof program.message === 'string')
  );
}

export type BoardOutletContext = {
  status: MatrixStatusType | null;
};

export default function BoardIndex() {
  const [matrixStatus, setMatrixStatus] = useState<MatrixStatusType | null>(null);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}/ws`);

    // const handleOpen = () => setStatus('open');
    // const handleClose = () => setStatus('closed');
    const handleError = (error: Event) => console.error('WebSocket error:', error);
    const handleMessage = async (event: MessageEvent) => {
      const message = event.data instanceof Blob ? await event.data.text() : event.data;

      if (typeof message !== 'string') {
        console.warn('Unexpected WebSocket message:', message);
        return;
      }

      try {
        const parsedMessage: unknown = JSON.parse(message);

        if (isMatrixStatus(parsedMessage)) {
          setMatrixStatus(parsedMessage);
          return;
        }
      }
      catch {
      }

      console.warn('Unexpected WebSocket message:', message);
    };

    // socket.addEventListener('open', handleOpen);
    // socket.addEventListener('close', handleClose);
    socket.addEventListener('error', handleError);
    socket.addEventListener('message', handleMessage);

    return () => {
      // socket.removeEventListener('open', handleOpen);
      // socket.removeEventListener('close', handleClose);
      socket.removeEventListener('error', handleError);
      socket.removeEventListener('message', handleMessage);
      socket.close();
    };
  }, []);

  return (
    <main
      // ref={pageContainerRef}
      className="w-screen bg-header-top font-figtree text-lg"
    >
      <div className="w-full bg-asteroid-header">
        <div
          className="
            relative mx-auto flex w-full max-w-xl flex-col p-5
            sm:px-0 sm:py-10
          "
        >
          <div className="flex justify-between">
            <Link
              to="/"
              className="
                flex w-[80px] items-center justify-center gap-2 rounded-lg bg-name py-2 text-sm font-semibold text-better-white
                hover:opacity-80
                sm:w-[90px] sm:text-base
              "
            >
              <ArrowLeft
                className="
                  size-4
                  sm:size-4.5
                "
              />
              <span className="block">Back</span>
            </Link>
          </div>
          <div className="
            my-10 flex w-full items-center gap-5
            sm:my-15 sm:gap-10
          "
          >
            <img
              src="/demos/board.png"
              className="
                h-auto w-30
                sm:h-30 sm:w-auto
              "
            />
            <h1
              className="
                text-[47px] leading-none font-bold text-name
                sm:text-[80px]
              "
            >
              The Board
            </h1>
          </div>
          <div className="
            font-zilla text-xl text-name
            sm:text-2xl
          "
          >
            <span>An LED matrix mounted above my TV to display information in a harder to read format.</span>
          </div>
          <MatrixStatus status={matrixStatus} />
          <p className="
            mt-8 text-sm font-light text-name uppercase
            sm:mt-15 sm:text-sm
          "
          >
            Made with:
          </p>
          <div className="mt-3 flex flex-wrap gap-3 text-name">
            <HeaderTech tech="Raspberry Pi" />
            <HeaderTech tech="Adafruit LED Matrix" />
            <HeaderTech tech="ADS-B Receiver" />
            <HeaderTech tech="MQTT" />
            <HeaderTech tech="SQLite" />
            <HeaderTech tech="Hono" />
            <HeaderTech tech="Cloudflare Tunnels" />
            <HeaderTech tech="rpi-led-matrix" />
          </div>
        </div>
      </div>
      <PagesNav />
      <title>The Board | John Heher</title>
      <div
        className="
          flex h-full min-h-dvh flex-1 flex-col bg-linear-to-b from-asteroid-top to-asteroid-bottom p-5
          sm:p-0
          sm:max-lg:px-5
        "
      >
        <Outlet context={{ status: matrixStatus }} />
      </div>

    </main>
  );
}
