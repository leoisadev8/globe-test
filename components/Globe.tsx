"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";

const GlobeGL = dynamic(() => import("react-globe.gl"), { ssr: false });

interface RobotMarker {
  id: string;
  lat: number;
  lng: number;
  color: string;
  secondaryColor: string;
  expression: "visor" | "terminal" | "x-eyes" | "dots" | "round";
  size: number;
  hasCompanion?: boolean;
  companionColor?: string;
  companionExpression?: "visor" | "terminal" | "x-eyes" | "dots" | "round";
}

const robotMarkers: RobotMarker[] = [
  {
    id: "japan-duo",
    lat: 42,
    lng: 145,
    color: "#9D4EDD",
    secondaryColor: "#1A1A2E",
    expression: "visor",
    size: 45,
    hasCompanion: true,
    companionColor: "#6B8E23",
    companionExpression: "terminal",
  },
  {
    id: "canada-pink",
    lat: 55,
    lng: -115,
    color: "#C77DFF",
    secondaryColor: "#FFD700",
    expression: "x-eyes",
    size: 38,
  },
  {
    id: "alaska-red",
    lat: 58,
    lng: -135,
    color: "#E63946",
    secondaryColor: "#2D6A4F",
    expression: "x-eyes",
    size: 40,
  },
  {
    id: "mexico-blue",
    lat: 23,
    lng: -102,
    color: "#4361EE",
    secondaryColor: "#1A1A2E",
    expression: "round",
    size: 42,
  },
];

const renderRobotMarker = (marker: RobotMarker): string => {
  const renderSingleRobot = (
    color: string,
    secondaryColor: string,
    expression: string,
    size: number,
    offsetY: number = 0
  ): string => {
    let eyes = "";
    const eyeY = 18 + offsetY;

    switch (expression) {
      case "visor":
        eyes = `
          <rect x="12" y="${eyeY - 2}" width="26" height="8" rx="2" fill="${secondaryColor}"/>
          <rect x="14" y="${eyeY}" width="6" height="4" rx="1" fill="#FFFFFF"/>
        `;
        break;
      case "terminal":
        eyes = `
          <rect x="10" y="${eyeY - 4}" width="30" height="12" rx="2" fill="${secondaryColor}"/>
          <text x="14" y="${eyeY + 5}" font-family="monospace" font-size="7" fill="#00FF00">0100</text>
        `;
        break;
      case "x-eyes":
        eyes = `
          <text x="14" y="${eyeY + 5}" font-family="sans-serif" font-size="10" font-weight="bold" fill="${secondaryColor}">x</text>
          <text x="30" y="${eyeY + 5}" font-family="sans-serif" font-size="10" font-weight="bold" fill="${secondaryColor}">x</text>
          <rect x="18" y="${eyeY + 10}" width="14" height="4" rx="2" fill="${secondaryColor}"/>
        `;
        break;
      case "round":
        eyes = `
          <circle cx="18" cy="${eyeY + 2}" r="5" fill="${secondaryColor}"/>
          <circle cx="32" cy="${eyeY + 2}" r="5" fill="${secondaryColor}"/>
          <circle cx="18" cy="${eyeY + 2}" r="2" fill="#FFFFFF"/>
          <circle cx="32" cy="${eyeY + 2}" r="2" fill="#FFFFFF"/>
        `;
        break;
      case "dots":
        eyes = `
          <circle cx="18" cy="${eyeY + 2}" r="3" fill="${secondaryColor}"/>
          <circle cx="32" cy="${eyeY + 2}" r="3" fill="${secondaryColor}"/>
        `;
        break;
    }

    return `
      <g transform="translate(0, ${offsetY})">
        <!-- Robot body -->
        <circle cx="25" cy="25" r="22" fill="${color}" stroke="#FFFFFF" stroke-width="3"/>

        <!-- Inner face area -->
        <circle cx="25" cy="25" r="17" fill="${color}" opacity="0.9"/>

        <!-- Eyes/Expression -->
        ${eyes}

        <!-- Antenna or detail -->
        <circle cx="25" cy="5" r="3" fill="${color}" stroke="#FFFFFF" stroke-width="2"/>
      </g>
    `;
  };

  let svgContent = "";
  let height = 50;

  if (marker.hasCompanion && marker.companionColor && marker.companionExpression) {
    height = 90;
    svgContent = `
      ${renderSingleRobot(marker.color, marker.secondaryColor, marker.expression, marker.size, 0)}
      ${renderSingleRobot(marker.companionColor, "#1A1A2E", marker.companionExpression, marker.size - 5, 38)}
    `;
  } else {
    svgContent = renderSingleRobot(marker.color, marker.secondaryColor, marker.expression, marker.size, 0);
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 ${height}" width="${marker.size}" height="${(marker.size * height) / 50}">
      <defs>
        <filter id="glow-${marker.id}" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#glow-${marker.id})">
        ${svgContent}
      </g>
    </svg>
  `;

  return svg;
};

export default function Globe() {
  const globeRef = useRef<any>(null);
  const [isClient, setIsClient] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setIsClient(true);
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  useEffect(() => {
    if (globeRef.current) {
      const globe = globeRef.current;

      // Set initial view to Pacific Ocean (matching screenshot)
      globe.pointOfView({ lat: 30, lng: -150, altitude: 2.2 }, 0);

      // Auto-rotate slowly
      globe.controls().autoRotate = true;
      globe.controls().autoRotateSpeed = 0.3;
      globe.controls().enableZoom = true;
      globe.controls().minDistance = 150;
      globe.controls().maxDistance = 500;
    }
  }, [isClient]);

  const markerSvgElement = useCallback((marker: RobotMarker) => {
    const el = document.createElement("div");
    el.innerHTML = renderRobotMarker(marker);
    el.style.cursor = "pointer";
    el.style.transition = "transform 0.2s ease";
    el.addEventListener("mouseenter", () => {
      el.style.transform = "scale(1.2)";
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "scale(1)";
    });
    return el;
  }, []);

  if (!isClient) {
    return (
      <div className="globe-loading">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="globe-wrapper">
      <GlobeGL
        ref={globeRef}
        width={dimensions.width}
        height={dimensions.height}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        showAtmosphere={true}
        atmosphereColor="#3a228a"
        atmosphereAltitude={0.25}
        htmlElementsData={robotMarkers}
        htmlElement={(d) => markerSvgElement(d as RobotMarker)}
        htmlAltitude={0.05}
        labelsData={[
          { lat: 78, lng: 16, text: "Svalbard", color: "#666" },
          { lat: 72, lng: -40, text: "Greenland", color: "#666" },
          { lat: 56, lng: -106, text: "Canada", color: "#666" },
          { lat: 39, lng: -98, text: "NORTH\nAMERICA", color: "#444" },
          { lat: 23, lng: -82, text: "Cuba", color: "#666" },
          { lat: 23, lng: -102, text: "Mexico", color: "#666" },
          { lat: 4, lng: -74, text: "Colombia", color: "#666" },
          { lat: -2, lng: -78, text: "Ecuador", color: "#666" },
          { lat: -6, lng: 147, text: "Papua New\nGuinea", color: "#666" },
          { lat: 25, lng: -160, text: "North\nPacific\nOcean", color: "#334" },
          { lat: -30, lng: -130, text: "South\nPacific\nOcean", color: "#334" },
        ]}
        labelText={(d: any) => d.text}
        labelSize={1.5}
        labelDotRadius={0}
        labelColor={(d: any) => d.color}
        labelResolution={2}
        labelAltitude={0.01}
      />
      <div className="mapbox-attribution">Mapbox</div>
    </div>
  );
}
