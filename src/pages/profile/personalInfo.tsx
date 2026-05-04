import React, { useState, useEffect } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  FormControl,
  FormLabel,
  Input,
  Button,
  IconButton,
  Container,
  SimpleGrid,
  InputGroup,
  InputRightAddon,
  useToast,
} from "@chakra-ui/react";
import { FaChevronLeft, FaSave } from "react-icons/fa";
import { useRouter } from "next/router";
import { motion } from "framer-motion";

const MotionBox = motion.create(Box);

const EditInfo = () => {
  const router = useRouter();
  const toast = useToast();
  const [isSaving, setIsSaving] = useState(false);

  // --- LOGIKA LOCAL STORAGE ---
  const [formData, setFormData] = useState({
    name: "Maciek",
    email: "maciek@example.com",
    weight: "82",
    height: "185",
    age: "26",
    gender: "Male",
  });

  // Pobieranie danych przy starcie
  useEffect(() => {
    const savedData = localStorage.getItem("userProfile");
    if (savedData) {
      setFormData(JSON.parse(savedData));
    }
  }, []);

  // Obsługa zmiany w polach
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    setIsSaving(true);

    // Zapis do localStorage
    setTimeout(() => {
      localStorage.setItem("userProfile", JSON.stringify(formData));
      setIsSaving(false);

      toast({
        title: "Profil zaktualizowany",
        description: "Twoje dane zostały zapisane w pamięci przeglądarki.",
        status: "success",
        duration: 2000,
        isClosable: true,
        position: "top",
      });
      router.back();
    }, 1000);
  };

  // --- STYLE (bez zmian) ---
  const animatedBg = {
    background: `
      radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 100%), 
      radial-gradient(ellipse at 70% 60%, #c3e060 0%, rgba(195, 224, 96, 0) 90%), 
      radial-gradient(ellipse at 30% 30%, #c3e060 0%, rgba(195, 224, 96, 0) 60%), 
      radial-gradient(ellipse at bottom left, #00a3cb 0%, rgba(0, 163, 203, 0) 70%), 
      linear-gradient(135deg, rgba(18, 46, 119, 0) 0%, rgba(18, 46, 119, 0) 75%, #122e77 100%), 
      linear-gradient(to right, #625793 0%, #d55d64 35%, #e49129 65%, #c0671c 100%)
    `,
    backgroundBlendMode: "lighten,saturation,screen,color-dodge,multiply",
  };

  const glassInputStyle = {
    bg: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "white",
    fontSize: "sm",
    fontWeight: "600",
    _focus: {
      borderColor: "#00E5FF",
      boxShadow: "0 0 15px rgba(0, 229, 255, 0.3)",
    },
    borderRadius: "xl",
  };

  const glassVariant = {
    bg: "rgba(255, 255, 255, 0.08)",
    backdropFilter: "blur(20px) saturate(180%)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    borderRadius: "24px",
  };

  return (
    <Box minH="100vh" position="relative" overflow="hidden" bg="#0f0c29">
      <MotionBox
        position="fixed"
        inset="-10%"
        zIndex={0}
        filter="blur(60px)"
        opacity={0.5}
        {...animatedBg}
        animate={{ x: [-10, 10, -10], y: [-10, 15, -10] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />

      <Container
        maxW="container.md"
        pt={6}
        pb={10}
        position="relative"
        zIndex={1}
      >
        <HStack mb={8} spacing={4}>
          <IconButton
            icon={<FaChevronLeft />}
            aria-label="Back"
            variant="ghost"
            color="white"
            onClick={() => router.back()}
            rounded="full"
          />
          <Heading size="md" color="white" fontWeight="900">
            Dane Osobowe
          </Heading>
        </HStack>

        <VStack spacing={8} align="stretch">
          <Box {...glassVariant} p={6}>
            <VStack spacing={6}>
              <FormControl>
                <FormLabel
                  fontWeight="900"
                  fontSize="10px"
                  color="#00E5FF"
                  letterSpacing="2px"
                >
                  IMIĘ I NAZWISKO
                </FormLabel>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  {...glassInputStyle}
                  h="50px"
                />
              </FormControl>
              <FormControl>
                <FormLabel
                  fontWeight="900"
                  fontSize="10px"
                  color="#00E5FF"
                  letterSpacing="2px"
                >
                  E-MAIL
                </FormLabel>
                <Input
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  {...glassInputStyle}
                  h="50px"
                />
              </FormControl>
            </VStack>
          </Box>

          <Box>
            <Text
              fontWeight="900"
              fontSize="10px"
              color="#FF9100"
              ml={4}
              mb={3}
              letterSpacing="3px"
            >
              STATYSTYKI FIZYCZNE
            </Text>
            <Box {...glassVariant} p={6}>
              <SimpleGrid columns={2} spacing={6}>
                <FormControl>
                  <FormLabel
                    fontWeight="900"
                    fontSize="10px"
                    color="whiteAlpha.500"
                  >
                    WAGA
                  </FormLabel>
                  <InputGroup>
                    <Input
                      name="weight"
                      value={formData.weight}
                      onChange={handleChange}
                      {...glassInputStyle}
                    />
                    <InputRightAddon
                      children="kg"
                      bg="whiteAlpha.100"
                      color="whiteAlpha.600"
                      border="none"
                    />
                  </InputGroup>
                </FormControl>
                <FormControl>
                  <FormLabel
                    fontWeight="900"
                    fontSize="10px"
                    color="whiteAlpha.500"
                  >
                    WZROST
                  </FormLabel>
                  <InputGroup>
                    <Input
                      name="height"
                      value={formData.height}
                      onChange={handleChange}
                      {...glassInputStyle}
                    />
                    <InputRightAddon
                      children="cm"
                      bg="whiteAlpha.100"
                      color="whiteAlpha.600"
                      border="none"
                    />
                  </InputGroup>
                </FormControl>
                <FormControl>
                  <FormLabel
                    fontWeight="900"
                    fontSize="10px"
                    color="whiteAlpha.500"
                  >
                    WIEK
                  </FormLabel>
                  <Input
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    {...glassInputStyle}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel
                    fontWeight="900"
                    fontSize="10px"
                    color="whiteAlpha.500"
                  >
                    PŁEĆ
                  </FormLabel>
                  <Input
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    {...glassInputStyle}
                  />
                </FormControl>
              </SimpleGrid>
            </Box>
          </Box>

          <Button
            leftIcon={<FaSave />}
            bg="#c3e060"
            color="#0f0c29"
            size="lg"
            h="60px"
            rounded="2xl"
            _hover={{ bg: "#d4ed7d", transform: "translateY(-2px)" }}
            isLoading={isSaving}
            onClick={handleSave}
            fontWeight="900"
            textTransform="uppercase"
          >
            Zapisz zmiany
          </Button>
        </VStack>
      </Container>
    </Box>
  );
};

export default EditInfo;
