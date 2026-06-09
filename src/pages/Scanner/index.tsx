import React, { useEffect, useState } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Icon,
  IconButton,
  Container,
  useToast,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  Button,
  Input
} from "@chakra-ui/react";
import { FaChevronLeft, FaBolt, FaBarcode } from "react-icons/fa";
import { useRouter } from "next/router";
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { motion } from "framer-motion";

const MotionBox = motion.create(Box);

const ScannerPage = () => {
  const router = useRouter();
  const toast = useToast();

  // --- ALERT STATE ---
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const cancelRef = React.useRef(null);
  const foodAmmount = React.useRef(null)
  
  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      {
        fps: 10,
        qrbox: { width: 280, height: 160 },
        aspectRatio: 1.0,
        formatsToSupport: [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.CODE_128,
        ],
      },
      false,
    );

    function onScanSuccess(decodedText: string) {
      // Pause/Stop the scanner on success to show the result
      setScannedResult(decodedText);
    }

    scanner.render(onScanSuccess, () => {});

    return () => {
      scanner
        .clear()
        .catch((err) => console.error("Scanner clear failed", err));
    };
  }, []);

  const closeAlert = () => {
    setScannedResult(null);
    // Refresh page or re-render scanner logic could go here if you want to scan again
  };
  const getAmmount = async () => {
    // 1. Sprawdzamy, czy użytkownik wpisał poprawną liczbę
    const portion = Number(value);
    if (isNaN(portion) || portion <= 0) {
      toast({
        title: "Błąd",
        description: "Podaj prawidłową wagę w gramach (np. 100).",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "top",
      });
      return;
    }

    // 2. Upewniamy się, że mamy zeskanowany kod kreskowy
    if (!scannedResult) return;

    // 3. Pobieramy token, tak jak ustaliliśmy wcześniej
    const token = localStorage.getItem("token");

    try {
      // 4. Wysyłamy dane na Twój backend
      const response = await fetch("http://localhost:8000/scan/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          barcode: scannedResult,
          portion_g: portion
        })
      });

      if (response.ok) {
        const data = await response.json();

        // 5. Powiadomienie o sukcesie (wykorzysta nazwę z bazy OFF/Twojej bazy)
        toast({
          title: "Dodano produkt!",
          description: `Zapisano: ${data.product_name || "Nieznany produkt"} (${portion}g)`,
          status: "success",
          duration: 3000,
          isClosable: true,
          position: "top",
        });

        // 6. Sprzątanie po sukcesie
        closeAlert();   // Zamykamy okienko
        setValue("");   // Czyścimy input

        // Opcjonalnie: odkomentuj poniższą linijkę, żeby po udanym skanie wracać od razu na stronę główną
        // void router.push("/Home");

      } else {
        const errorData = await response.json();
        toast({
          title: "Błąd zapisu",
          description: errorData.detail || "Nie udało się dodać produktu.",
          status: "error",
          duration: 3000,
          isClosable: true,
          position: "top",
        });
      }
    } catch (error) {
      console.error("Błąd połączenia z backendem:", error);
      toast({
        title: "Błąd",
        description: "Problem z połączeniem z serwerem.",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "top",
      });
    }
  };
  const [value, setValue] = useState("");
  // Shared Animated Background
  const animatedBg = {
    background: `
      radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 100%), 
      radial-gradient(ellipse at 70% 60%, #c3e060 0%, rgba(195, 224, 96, 0) 90%), 
      radial-gradient(ellipse at bottom left, #00a3cb 0%, rgba(0, 163, 203, 0) 70%), 
      linear-gradient(to right, #625793 0%, #d55d64 35%, #e49129 65%, #c0671c 100%)
    `,
    backgroundBlendMode: "lighten,saturation,screen,color-dodge,multiply",
  };

  return (
    <Box minH="100vh" position="relative" overflow="hidden" bg="#0f0c29">
      <MotionBox
        position="fixed"
        inset="-10%"
        zIndex={0}
        filter="blur(60px)"
        opacity={0.4}
        {...animatedBg}
      />

      <Container maxW="container.md" pt={6} position="relative" zIndex={1}>
        {/* Header */}
        <HStack justify="space-between" mb={8}>
          <IconButton
            icon={<FaChevronLeft />}
            aria-label="Back"
            variant="ghost"
            color="white"
            rounded="full"
            onClick={() => router.back()}
          />
          <Heading
            size="md"
            color="white"
            fontWeight="900"
            letterSpacing="-0.5px"
          >
            Scan Product
          </Heading>
          <IconButton
            icon={<FaBolt />}
            aria-label="Flash"
            variant="ghost"
            color="whiteAlpha.600"
            rounded="full"
          />
        </HStack>
        Home
        <VStack spacing={6}>
          <Box
            w="full"
            maxW="400px"
            h="400px"
            position="relative"
            borderRadius="32px"
            overflow="hidden"
            border="1px solid rgba(255,255,255,0.2)"
          >
            <div id="reader" style={{ width: "100%", height: "100%" }}></div>

            {/* Custom UI Scan Frame */}
          </Box>

          <Box
            w="full"
            p={6}
            borderRadius="24px"
            bg="rgba(255, 255, 255, 0.08)"
            backdropFilter="blur(20px)"
            border="1px solid rgba(255, 255, 255, 0.15)"
          >
            <VStack spacing={3} align="start">
              <HStack color="#00E5FF">
                <FaBolt />
                <Text fontWeight="900" fontSize="xs" letterSpacing="1px">
                  SCANNING ACTIVE
                </Text>
              </HStack>
              <Text color="whiteAlpha.800" fontSize="sm" fontWeight="600">
                Point the camera at a barcode to automatically detect
                nutritional information.
              </Text>
            </VStack>
          </Box>
        </VStack>
      </Container>

      {/* --- PREMIUM ALERT DIALOG --- */}
      <AlertDialog
        isOpen={!!scannedResult}
        leastDestructiveRef={cancelRef}
        onClose={closeAlert}
        isCentered
      >
        <AlertDialogOverlay backdropFilter="blur(10px)">
          <AlertDialogContent
            bg="rgba(15, 12, 41, 0.95)"
            border="1px solid rgba(255, 255, 255, 0.2)"
            borderRadius="32px"
            color="white"
            m={4}
          >
            <AlertDialogHeader
              fontSize="lg"
              fontWeight="900"
              textAlign="center"
            >
              <Icon as={FaBarcode} color="#c3e060" mr={2} />
              Wpisz wielkość piorcji w gramach:
            </AlertDialogHeader>

            <AlertDialogBody textAlign="center">
              <Input ref ={foodAmmount} placeholder="100g" variant="outline" 
              value={value}
              onChange={(e) => setValue(e.target.value)} />
            </AlertDialogBody>

            <AlertDialogFooter justifyContent="center" pb={8}>
              <Button
                ref={cancelRef}
                onClick={getAmmount}
                bg="#c3e060"
                color="#0f0c29"
                rounded="full"
                px={10}
                fontWeight="900"
                _hover={{ bg: "#d4ed7d" }}
              >
                GOTOWE
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
};

export default ScannerPage;
